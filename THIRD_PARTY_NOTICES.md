# Third-Party Notices

This is an inventory of principal components identified in the project.
It is not a complete dependency license audit.

Third-party components retain their own licenses and copyright notices.
This document does not replace required license texts or source offers.

| Component | Identified license |
|---|---|
| FastAPI | MIT |
| Pydantic | MIT |
| Uvicorn | BSD-3-Clause |
| python-dotenv | BSD-3-Clause |
| EasyOCR | Apache-2.0 |
| python-multipart | Apache-2.0 |
| google-auth | Apache-2.0 |
| Requests | Apache-2.0 |
| CacheControl | Apache-2.0 |
| Firebase JavaScript SDK | Apache-2.0, with additional bundled notices |
| pywebpush | MPL-2.0 |
| cryptography | Apache-2.0 OR BSD-3-Clause |
| Pillow | MIT-CMU |
| NumPy | BSD-3-Clause and bundled component licenses |
| PyTorch / torchvision | BSD and additional bundled component licenses |
| tzdata | Apache-2.0 for the package; inspect bundled data notices |
| edge-tts | Primarily LGPLv3, with MIT-covered files |
| Ultralytics | AGPL-3.0 or a separately obtained Enterprise license |
| Python | Python Software Foundation license and bundled notices |
| SQLite | Public domain; inspect the SQLite copyright statement |

## Primary License References

- [FastAPI](https://github.com/fastapi/fastapi/blob/master/LICENSE)
- [Uvicorn](https://github.com/encode/uvicorn/blob/main/LICENSE.md)
- [Pydantic](https://github.com/pydantic/pydantic/blob/main/LICENSE)
- [EasyOCR](https://github.com/JaidedAI/EasyOCR/blob/master/LICENSE)
- [Firebase SDK](https://github.com/firebase/firebase-js-sdk/blob/main/LICENSE)
- [pywebpush](https://github.com/web-push-libs/pywebpush/blob/main/LICENSE)
- [edge-tts](https://github.com/rany2/edge-tts/blob/7.3.1/LICENSE)
- [Ultralytics licensing](https://www.ultralytics.com/license)
- [SQLite copyright](https://www.sqlite.org/copyright.html)

## Ultralytics Licensing Status

This project uses the Ultralytics package. The training notebook uses
YOLOv8 pretrained weights.

Ultralytics describes AGPL-3.0 and Enterprise licensing options.
The maintainer must determine and satisfy the applicable obligations
before representing the project as license-compliant.

A public GitHub repository or an acknowledgement alone does not establish
compliance. This document does not claim an Enterprise license exists.

## Remaining Work

- Record exact dependency versions for each released build.
- Review transitive dependencies and bundled native libraries.
- Preserve applicable upstream copyright and license texts.
- Meet source-disclosure obligations where applicable.
- Verify model, dataset, image and generated-audio permissions separately.

No blanket MIT license is asserted for the complete system.