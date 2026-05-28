import numpy as np

def normalize_landmarks(landmarks: np.ndarray) -> np.ndarray:
    """
    Normalize landmark coordinates relative to hand bounding box center.
    
    Input shape: [T, F] where T is sequence length, F is feature dimensions.
    Assumes F comprises:
      - Left Hand: 21 points x 3 coordinates (x, y, z) = 63
      - Right Hand: 21 points x 3 coordinates (x, y, z) = 63
      - Pose: 33 points x 4 coordinates (x, y, z, visibility) = 132
      - Face (reduced): 70 points x 3 coordinates (x, y, z) = 210
      Total coordinates F = 468.
      
    Normalization steps:
      1. Center relative to dominant hand wrist (landmark 0 or center of wrist positions).
      2. Scale relative to dominant hand max bounding box diameter to ensure distance scale invariance.
    """
    T, F = landmarks.shape
    normalized = landmarks.copy()
    
    # Extract left hand coordinates [T, 21, 3] and right hand coordinates [T, 21, 3]
    left_hand = normalized[:, 0:63].reshape(T, 21, 3)
    right_hand = normalized[:, 63:126].reshape(T, 21, 3)
    
    # Process each frame independently
    for t in range(T):
        # Determine dominant hand based on coordinate presence (non-zero entries)
        left_active = np.any(left_hand[t] != 0.0)
        right_active = np.any(right_hand[t] != 0.0)
        
        # Center of coordinates translation
        wrist = np.zeros(3)
        scale = 1.0
        
        if right_active:
            # Use right hand wrist (first landmark)
            wrist = right_hand[t, 0].copy()
            # Calculate hand bounding box extent
            diffs = right_hand[t] - wrist
            distances = np.linalg.norm(diffs, axis=1)
            scale = np.max(distances)
        elif left_active:
            # Use left hand wrist
            wrist = left_hand[t, 0].copy()
            diffs = left_hand[t] - wrist
            distances = np.linalg.norm(diffs, axis=1)
            scale = np.max(distances)
        else:
            # Fallback: Pose-based center (e.g. nose tip or neck joints) if hand not present
            pose = normalized[t, 126:258].reshape(33, 4)
            wrist = pose[0, :3].copy() # nose tip
            scale = 1.0

        # Avoid divide by zero
        if scale < 1e-6:
            scale = 1.0
            
        # Normalization operations
        # Shift and scale hands
        for i in range(21):
            if right_active:
                right_hand[t, i] = (right_hand[t, i] - wrist) / scale
            if left_active:
                left_hand[t, i] = (left_hand[t, i] - wrist) / scale
                
        # Shift and scale Pose skeleton
        pose = normalized[t, 126:258].reshape(33, 4)
        for i in range(33):
            pose[i, :3] = (pose[i, :3] - wrist) / scale
        normalized[t, 126:258] = pose.flatten()
        
        # Shift and scale Face mesh landmarks
        face = normalized[t, 258:468].reshape(70, 3)
        for i in range(70):
            face[i] = (face[i] - wrist) / scale
        normalized[t, 258:468] = face.flatten()
        
    # Reassemble hands
    normalized[:, 0:63] = left_hand.reshape(T, 63)
    normalized[:, 63:126] = right_hand.reshape(T, 63)
    
    return normalized


def temporal_resample(landmarks: np.ndarray, target_frames: int = 64) -> np.ndarray:
    """
    Linearly resample sequences from variable lengths T to target_frames (default: 64)
    using 1D linear interpolation across coordinates.
    """
    T, F = landmarks.shape
    if T == target_frames:
        return landmarks
        
    resampled = np.zeros((target_frames, F))
    src_indices = np.linspace(0, T - 1, T)
    tgt_indices = np.linspace(0, T - 1, target_frames)
    
    for f in range(F):
        resampled[:, f] = np.interp(tgt_indices, src_indices, landmarks[:, f])
        
    return resampled


def preprocess_sample(raw_sequence: np.ndarray, target_fps: int = 30) -> np.ndarray:
    """
    Unified entry point to preprocess a frame-sequence landmark coordinate matrix.
    Input shape: [T, 468]
    Output shape: [64, 468]
    """
    normalized = normalize_landmarks(raw_sequence)
    resampled = temporal_resample(normalized, target_frames=64)
    return resampled
