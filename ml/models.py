import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class PositionalEncoding(nn.Module):
    """
    Standard sinusoidal positional encoding for temporal landmark coordinates.
    """
    def __init__(self, d_model: int, max_len: int = 200, dropout: float = 0.1):
        super().__init__()
        self.dropout = nn.Dropout(p=dropout)

        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len, dtype=torch.float).unsqueeze(1)
        div_term = torch.exp(torch.arange(0, d_model, 2).float() * (-math.log(10000.0) / d_model))
        
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        pe = pe.unsqueeze(0)
        self.register_buffer('pe', pe)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x shape: [B, T, D]
        x = x + self.pe[:, :x.size(1)]
        return self.dropout(x)


class MobileNetV3AuxiliaryBranch(nn.Module):
    """
    MobileNetV3-Small equivalent feature extractor for high-fidelity hand RGB patches (128x128 px).
    Exposes a spatial visual feature representation to fuse with landmarks.
    """
    def __init__(self, output_dim: int = 256):
        super().__init__()
        # Simple convolutional backbone representing the MobileNetV3 crop extractor
        self.features = nn.Sequential(
            nn.Conv2d(3, 16, kernel_size=3, stride=2, padding=1), # 64x64
            nn.BatchNorm2d(16),
            nn.Hardswish(),
            nn.Conv2d(16, 32, kernel_size=3, stride=2, padding=1), # 32x32
            nn.BatchNorm2d(32),
            nn.Hardswish(),
            nn.Conv2d(32, 64, kernel_size=3, stride=2, padding=1), # 16x16
            nn.BatchNorm2d(64),
            nn.Hardswish(),
            nn.Conv2d(64, 128, kernel_size=3, stride=2, padding=1), # 8x8
            nn.BatchNorm2d(128),
            nn.Hardswish(),
            nn.AdaptiveAvgPool2d((1, 1)) # 1x1
        )
        self.fc = nn.Linear(128, output_dim)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # Input image patch shape: [B, 3, 128, 128]
        features = self.features(x)
        features = torch.flatten(features, 1)
        return self.fc(features) # [B, output_dim]


class SignFormerLite(nn.Module):
    """
    SignFormer-Lite: A lightweight Vision Transformer for spatiotemporal landmark sequences,
    optionally fused with spatial visual crop features from an auxiliary RGB branch.
    """
    def __init__(
        self,
        feature_dim: int = 468,
        d_model: int = 256,
        nhead: int = 8,
        num_layers: int = 6,
        dim_feedforward: int = 512,
        dropout: float = 0.1,
        num_classes: int = 1800,  # Pre-populated for ISL classes
        max_seq_len: int = 64,
        use_rgb_aux: bool = False
    ):
        super().__init__()
        self.use_rgb_aux = use_rgb_aux
        
        # Landmark coordinate linear projection
        self.input_proj = nn.Linear(feature_dim, d_model)
        self.pos_encoding = PositionalEncoding(d_model, max_seq_len, dropout)
        
        # Transformer Encoder
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=d_model,
            nhead=nhead,
            dim_feedforward=dim_feedforward,
            dropout=dropout,
            activation='gelu',
            batch_first=True,
            norm_first=True
        )
        self.transformer_encoder = nn.TransformerEncoder(encoder_layer, num_layers)
        
        # Optional RGB branch
        if use_rgb_aux:
            self.rgb_branch = MobileNetV3AuxiliaryBranch(output_dim=d_model)
            # Cross-attention block to fuse visual features and landmark features
            self.fusion_cross_attention = nn.MultiheadAttention(embed_dim=d_model, num_heads=4, batch_first=True)
            self.fusion_norm = nn.LayerNorm(d_model)

        self.classifier = nn.Sequential(
            nn.LayerNorm(d_model),
            nn.Linear(d_model, num_classes)
        )

    def forward(self, landmarks: torch.Tensor, rgb_patches: torch.Tensor = None, padding_mask: torch.Tensor = None) -> torch.Tensor:
        # landmarks shape: [B, T, F] where F = 468
        x = self.input_proj(landmarks) # [B, T, d_model]
        x = self.pos_encoding(x) # [B, T, d_model]
        
        # Pass through Transformer encoder
        x_encoded = self.transformer_encoder(x, src_key_padding_mask=padding_mask) # [B, T, d_model]
        
        # Temporal Average Pooling
        out = x_encoded.mean(dim=1) # [B, d_model]
        
        # If auxiliary branch is active, perform spatial feature fusion
        if self.use_rgb_aux and rgb_patches is not None:
            rgb_features = self.rgb_branch(rgb_patches).unsqueeze(1) # [B, 1, d_model]
            # Cross-attention (query: rgb features, key/value: landmarks representations)
            fused, _ = self.fusion_cross_attention(query=rgb_features, key=x_encoded, value=x_encoded)
            out = self.fusion_norm(out + fused.squeeze(1))
            
        return self.classifier(out) # [B, num_classes]


class StreamSignCTC(nn.Module):
    """
    StreamSign-CTC: Continuous Sign Language Recognition model.
    Inherits frozen representations from SignFormer-Lite and parses sequences
    using a Bidirectional Temporal Transformer (BiTT) decoded via CTC loss.
    """
    def __init__(
        self,
        backbone: SignFormerLite,
        vocabulary_size: int = 1800,
        d_model: int = 256,
        nhead: int = 4,
        num_layers: int = 2,
        dim_feedforward: int = 512,
        dropout: float = 0.1
    ):
        super().__init__()
        # Freeze SignFormer-Lite backbone
        self.backbone = backbone
        for param in self.backbone.parameters():
            param.requires_grad = False
            
        # Bidirectional Temporal Transformer Encoder
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=d_model,
            nhead=nhead,
            dim_feedforward=dim_feedforward,
            dropout=dropout,
            activation='gelu',
            batch_first=True,
            norm_first=True
        )
        self.bitt = nn.TransformerEncoder(encoder_layer, num_layers)
        
        # Classifier mapping to classes + 1 CTC blank token
        self.ctc_head = nn.Linear(d_model, vocabulary_size + 1)

    def forward(self, landmark_windows: torch.Tensor) -> torch.Tensor:
        # Input shape: [B, W, T, F] - Batch of W sliding windows of T frames
        B, W, T, F = landmark_windows.shape
        
        # Flatten batch and window dimensions to run through backbone
        flat_windows = landmark_windows.view(B * W, T, F)
        
        # Extract features per window using frozen backbone representation
        with torch.no_grad():
            # Get output before classification head (global pooling is x.mean(dim=1))
            # Recreate backbone forward pass up to encoder
            x = self.backbone.input_proj(flat_windows)
            x = self.backbone.pos_encoding(x)
            features = self.backbone.transformer_encoder(x) # [B*W, T, d_model]
            pooled_features = features.mean(dim=1) # [B*W, d_model]
            
        # Reshape back to sequence of windows: [B, W, d_model]
        window_sequence = pooled_features.view(B, W, -1)
        
        # Contextual sequence parsing with Bidirectional Temporal Transformer
        sequence_representation = self.bitt(window_sequence) # [B, W, d_model]
        
        # Output probability logits for CTC: [B, W, vocabulary_size + 1]
        logits = self.ctc_head(sequence_representation)
        
        return logits


class GlossToTextTransformer(nn.Module):
    """
    GlossToText-v1: Sequence-to-Sequence translation model mapping recognized
    sign language glosses to coherent natural language English sentences.
    """
    def __init__(
        self,
        gloss_vocab_size: int = 2000,
        text_vocab_size: int = 32000,
        d_model: int = 256,
        nhead: int = 4,
        num_encoder_layers: int = 4,
        num_decoder_layers: int = 4,
        dim_feedforward: int = 512,
        dropout: float = 0.1,
        max_seq_len: int = 128
    ):
        super().__init__()
        self.d_model = d_model
        
        # Embeddings
        self.gloss_embedding = nn.Embedding(gloss_vocab_size, d_model)
        self.text_embedding = nn.Embedding(text_vocab_size, d_model)
        
        # Positional Encoding
        self.pos_encoding = PositionalEncoding(d_model, max_seq_len, dropout)
        
        # Encoder & Decoder Stack
        self.transformer = nn.Transformer(
            d_model=d_model,
            nhead=nhead,
            num_encoder_layers=num_encoder_layers,
            num_decoder_layers=num_decoder_layers,
            dim_feedforward=dim_feedforward,
            dropout=dropout,
            batch_first=True,
            custom_encoder=None,
            custom_decoder=None
        )
        
        # Text Projection Head
        self.text_projection = nn.Linear(d_model, text_vocab_size)

    def generate_square_subsequent_mask(self, sz: int, device: torch.device) -> torch.Tensor:
        mask = (torch.triu(torch.ones(sz, sz, device=device)) == 1).transpose(0, 1)
        mask = mask.float().masked_fill(mask == 0, float('-inf')).masked_fill(mask == 1, float(0.0))
        return mask

    def forward(
        self,
        gloss_seq: torch.Tensor,
        target_seq: torch.Tensor,
        gloss_padding_mask: torch.Tensor = None,
        target_padding_mask: torch.Tensor = None
    ) -> torch.Tensor:
        # gloss_seq: [B, Src_Len], target_seq: [B, Tgt_Len]
        src_emb = self.pos_encoding(self.gloss_embedding(gloss_seq) * math.sqrt(self.d_model))
        tgt_emb = self.pos_encoding(self.text_embedding(target_seq) * math.sqrt(self.d_model))
        
        # Generate decoder target mask to maintain autoregressive constraint
        tgt_mask = self.generate_square_subsequent_mask(target_seq.size(1), target_seq.device)
        
        # Transformer forward pass
        out = self.transformer(
            src=src_emb,
            tgt=tgt_emb,
            src_key_padding_mask=gloss_padding_mask,
            tgt_key_padding_mask=target_padding_mask,
            tgt_mask=tgt_mask
        )
        
        return self.text_projection(out) # [B, Tgt_Len, text_vocab_size]

    def translate(self, gloss_seq: torch.Tensor, max_len: int = 50, start_token: int = 1, end_token: int = 2) -> torch.Tensor:
        """
        Greedy decoding inference translation.
        """
        device = gloss_seq.device
        B = gloss_seq.size(0)
        
        src_emb = self.pos_encoding(self.gloss_embedding(gloss_seq) * math.sqrt(self.d_model))
        memory = self.transformer.encoder(src_emb)
        
        # Start decoding with start_token
        ys = torch.full((B, 1), start_token, dtype=torch.long, device=device)
        
        for i in range(max_len - 1):
            tgt_emb = self.pos_encoding(self.text_embedding(ys) * math.sqrt(self.d_model))
            tgt_mask = self.generate_square_subsequent_mask(ys.size(1), device)
            
            out = self.transformer.decoder(tgt_emb, memory, tgt_mask=tgt_mask)
            logits = self.text_projection(out[:, -1])
            _, next_word = torch.max(logits, dim=1)
            
            ys = torch.cat([ys, next_word.unsqueeze(1)], dim=1)
            
            # Check if all batches hit end_token
            if (ys == end_token).any(dim=1).all():
                break
                
        return ys
