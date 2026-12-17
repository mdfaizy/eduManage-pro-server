# Optional document formats | proposal only

Current private uploads accept validated PNG only. Keep JPEG and PDF disabled until the school document categories, retention rules, per-file limits, quota units and operating costs are approved. DOCX stays outside this proposal.

1. For JPEG photographs require full decoding, bounded dimensions and memory, orientation handling, metadata removal and server-side re-encoding. Check the normalized size against the school quota.
2. For PDF certificates require a maintained parser with time, page and memory limits. Reject encrypted files, embedded attachments, scripts and interactive actions. Hold files privately pending scanning and review.
3. Use the existing school and owner authorization model. Keep original and normalized file sizes distinguishable, define which bytes are billable, and make upload, replacement, retirement and failed-write cleanup reconcile to the same ledger.
4. Before enabling either type, require approved test fixtures, readability checks, access tests, cleanup evidence and a retention and deletion review. Confirm storage and scanner operations separately. No storage provider, schema, policy or file acceptance changes have been made.
