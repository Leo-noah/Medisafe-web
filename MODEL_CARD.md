# MediSafe Ingredient/Strength Detector

## Purpose

Detect ingredient and strength text regions in medicine packaging images.
Detected regions support OCR and comparison with catalogue information.

The model does not verify medicine identity, diagnose conditions,
prescribe doses or determine whether a medicine is appropriate for a person.

## Implementation

- Framework: Ultralytics YOLO / PyTorch
- Training notebook base model: yolov8n.pt
- Expected checkpoint: ingredient_strength_best.pt
- Class 0: ingredient
- Class 1: strength

The exact deployed checkpoint, hash and training run must be recorded
before a reproducible release is claimed.

## Training Data

The ingredient/strength image-source permissions and complete dataset
provenance remain to be documented.

The earlier Kabul University drug-name dataset is a separate dataset.
See [Data sources](DATA_SOURCES.md).

## Evaluation

No independently verified accuracy, recall or latency result is claimed
by this document.

Record dataset splits, evaluation methods, metrics, hardware and
representative failure cases when those results are available.

## Limitations

Small text, glare, blur, curved packaging, unfamiliar layouts and
incomplete labels can cause detection or OCR errors.

Compare scan results with the original packaging.
A successful catalogue match is not clinical verification.

## Licensing and Distribution

The checkpoint is not included in the repository.

Ultralytics licensing and the underlying training-data permissions
must be considered separately. Excluding the weights from Git does
not by itself resolve licensing obligations.

See [Third-party notices](THIRD_PARTY_NOTICES.md).