# Bank account rule scout (RBI + SBI)

Checked on: 2026-12-30

## Findings

- **Regulator-level route:** RBI's KYC FAQ says KYC updating can be done at the bank branch; other permitted modes include Aadhaar OTP based e-KYC and V-CIP (where provided). When an OVD or other document already submitted at account opening is changed/updated, the customer must submit the updated OVD/other document to the regulated entity within 30 days; the bank acknowledges receipt. For periodic KYC updates with changed KYC information, RBI Q25 refers to the documents in Q5 (the listed OVDs). This is a general KYC update route, not a complete bank-account name/DOB correction procedure. [RBI KYC FAQ, Q24, Q25 and Q32](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/KYC09062025.pdf)
- **RBI identity document scope:** For account opening, RBI lists passport, driving licence, Aadhaar, voter ID, NREGA job card, or NPR letter as OVDs with name and address. This list is specifically in the account-opening answer. [RBI KYC FAQ, Q5](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/KYC09062025.pdf)
- **RBI name-change case is limited:** RBI Q9 says that to open an account when the OVD has the former name, submit the former-name OVD plus a Gazette notification or state-issued marriage certificate, as applicable. This is explicitly an account-opening scenario; do not apply it as a verified existing-account correction rule. The FAQ provides no matching existing-account DOB-correction proof or process.
- **SBI evidence:** SBI's Annexure B is titled “KYC Updation Form Individual”; it has fields for customer name “same as ID Proof,” DOB, and a proof-of-identity/address section listing passport, voter ID, driving licence, Aadhaar, NREGA job card, or NPR letter. The form does not specify a name-change instrument, DOB correction evidence, or an adjudication process. [SBI KYC Updation Form Individual, Annexure B](https://sbi.co.in/documents/16012/22770835/05092022_ANNEX%20%20B%20KYC%20UPDATION%20FORM%20INDIVIDUAL.pdf/36cb82f1-4f32-660b-7b16-7d32eb8c52f7?t=1662381281150)
- **SBI Annexure A** is a self-declaration for “no change in KYC information.” It says customers should disclose changes immediately and within 30 days, but is not a form to claim a correction. [SBI KYC Annexure A](https://sbi.co.in/documents/16012/0/KYC%2BAnnexure%2BA%2B%282%29.pdf/2b1959f1-e839-66c5-beac-711fe6d8b553?t=1752933016548)

## Rule decision

- **Name correction:** UNVERIFIED for an existing bank account. RBI Q9 covers new account opening only. SBI's opened KYC update forms do not say which proof establishes a name correction or what office handles it. Do not recommend this move yet.
- **DOB correction:** UNVERIFIED. The SBI KYC update form has a DOB field, but no DOB proof or correction procedure. RBI's checked FAQ does not specify one for an existing account. Do not recommend this move yet.
- **Limits:** No lifetime name or DOB correction limit found in the checked RBI FAQ or SBI forms. Treat as unknown, not unlimited.
- **Office:** The responsible office for a correction is not specified in these sources. RBI permits KYC updation at the RE branch, but that alone does not verify that any branch can adjudicate a name/DOB correction. Do not name a specific office beyond “ask the account-holding bank” until the bank's correction instructions are supplied.
- **Missing evidence request:** Ask for the official bank-specific name/DOB correction instruction, or official text plus URL from the account-holding bank. For SBI specifically, ask for its published correction rule or written branch instruction identifying accepted evidence and handling office. Don't infer from recruitment document rules or from the RBI new-account name-change answer.

## Sources opened

- RBI, *FAQs on Master Direction on KYC dated February 25, 2016* (June 9, 2025): https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/KYC09062025.pdf
- SBI, *KYC Updation Form Individual, Annexure B*: https://sbi.co.in/documents/16012/22770835/05092022_ANNEX%20%20B%20KYC%20UPDATION%20FORM%20INDIVIDUAL.pdf/36cb82f1-4f32-660b-7b16-7d32eb8c52f7?t=1662381281150
- SBI, *KYC Annexure A*: https://sbi.co.in/documents/16012/0/KYC%2BAnnexure%2BA%2B%282%29.pdf/2b1959f1-e839-66c5-beac-711fe6d8b553?t=1752933016548
