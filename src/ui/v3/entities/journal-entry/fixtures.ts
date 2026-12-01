import type { EditorTaxAccounts } from "./tax-assist";

/**
 * Tax accounts of three charts of accounts, as the app hands them in
 * (`editorTaxAccounts` in the app, F964d6). Story data only — the components
 * know no account number of their own.
 */

/** DATEV standard chart SKR03. */
export const TAX_ACCOUNTS_SKR03: EditorTaxAccounts = {
  assistByTaxKey: {
    "2": { accountNumber: "1771", accountName: "Umsatzsteuer 7 %", ratePercent: 7 },
    "3": { accountNumber: "1776", accountName: "Umsatzsteuer 19 %", ratePercent: 19 },
    "8": { accountNumber: "1571", accountName: "Abziehbare Vorsteuer 7 %", ratePercent: 7 },
    "9": { accountNumber: "1576", accountName: "Abziehbare Vorsteuer 19 %", ratePercent: 19 },
  },
  standardAccountNumbers: ["1571", "1576", "1771", "1776"],
  reverseChargeAccountNumbers: ["1574", "1577", "1774", "1787"],
};

/** DATEV standard chart SKR04. */
export const TAX_ACCOUNTS_SKR04: EditorTaxAccounts = {
  assistByTaxKey: {
    "2": { accountNumber: "3801", accountName: "Umsatzsteuer 7 %", ratePercent: 7 },
    "3": { accountNumber: "3806", accountName: "Umsatzsteuer 19 %", ratePercent: 19 },
    "8": { accountNumber: "1401", accountName: "Abziehbare Vorsteuer 7 %", ratePercent: 7 },
    "9": { accountNumber: "1406", accountName: "Abziehbare Vorsteuer 19 %", ratePercent: 19 },
  },
  standardAccountNumbers: ["1401", "1406", "3801", "3806"],
  reverseChargeAccountNumbers: ["1404", "1407", "3804", "3837"],
};

/**
 * SKR04, but the client books all 19 % input tax on its own account 1400 —
 * the derived tax line has to land there, not on 1406.
 */
export const TAX_ACCOUNTS_OWN_INPUT_TAX: EditorTaxAccounts = {
  ...TAX_ACCOUNTS_SKR04,
  assistByTaxKey: {
    ...TAX_ACCOUNTS_SKR04.assistByTaxKey,
    "9": { accountNumber: "1400", accountName: "Abziehbare Vorsteuer", ratePercent: 19 },
  },
  standardAccountNumbers: ["1400", "1401", "3801", "3806"],
};
