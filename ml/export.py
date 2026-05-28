import os
import torch
from ml.models import SignFormerLite, StreamSignCTC, GlossToTextTransformer

def export_signformer_lite_onnx(output_path: str = "backend/gesture_api/models/signformer_lite.onnx"):
    """
    Traces and exports the SignFormerLite spatiotemporal keypoints classifier to ONNX format.
    Input shape: [B, T, F] where B=1, T=64, F=468
    """
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    # Initialize mock model
    model = SignFormerLite(
        feature_dim=468,
        d_model=256,
        nhead=8,
        num_layers=6,
        dim_feedforward=512,
        dropout=0.0, # Disable dropout for inference export
        num_classes=1800, # Focused on ISL classes
        max_seq_len=64
    )
    model.eval()
    
    # Create dummy input: [Batch, Sequence_Length, Features]
    dummy_input = torch.randn(1, 64, 468)
    
    # Export the model
    torch.onnx.export(
        model,
        dummy_input,
        output_path,
        export_params=True,
        opset_version=17,
        do_constant_folding=True,
        input_names=['landmarks'],
        output_names=['logits'],
        dynamic_axes={
            'landmarks': {0: 'batch_size'},
            'logits': {0: 'batch_size'}
        }
    )
    print(f"Successfully exported SignFormer-Lite to: {output_path}")


def export_glosstotext_onnx(output_path: str = "backend/translation_api/models/glosstotext_v1.onnx"):
    """
    Traces and exports the sequence-to-sequence GlossToTextTransformer to ONNX format.
    """
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    model = GlossToTextTransformer(
        gloss_vocab_size=2000,
        text_vocab_size=32000,
        d_model=256,
        nhead=4,
        num_encoder_layers=4,
        num_decoder_layers=4
    )
    model.eval()
    
    # Create dummy inputs: Src sequence [1, 20] and Tgt sequence [1, 20]
    dummy_src = torch.ones(1, 20, dtype=torch.long)
    dummy_tgt = torch.ones(1, 20, dtype=torch.long)
    
    torch.onnx.export(
        model,
        (dummy_src, dummy_tgt),
        output_path,
        export_params=True,
        opset_version=17,
        do_constant_folding=True,
        input_names=['gloss_seq', 'target_seq'],
        output_names=['projection_logits'],
        dynamic_axes={
            'gloss_seq': {0: 'batch_size', 1: 'seq_len'},
            'target_seq': {0: 'batch_size', 1: 'seq_len'},
            'projection_logits': {0: 'batch_size', 1: 'seq_len'}
        }
    )
    print(f"Successfully exported GlossToText-v1 to: {output_path}")


if __name__ == "__main__":
    export_signformer_lite_onnx()
    export_glosstotext_onnx()
