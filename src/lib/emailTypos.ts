// The providers that learners use most. Real providers with similar names are listed too, so they're never "corrected".
const PROVIDERS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];
const REAL = [...PROVIDERS, "mail.com", "ymail.com", "email.com", "live.com", "googlemail.com", "proton.me", "protonmail.com", "aol.com", "yahoo.co.uk", "hotmail.co.uk", "yahoo.fr", "hotmail.fr", "outlook.fr"];

/** Whether one wrong, missing, extra or swapped letter turns one word into the other. */
function oneSlipApart(a: string, b: string): boolean {
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  const x = a.slice(start, a.length - end);
  const y = b.slice(start, b.length - end);
  return (x.length <= 1 && y.length <= 1) || (x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0]);
}

/** The address the learner probably meant, like ann@gmail.com for ann@gmial.con. Null when it looks fine. */
export function likelyEmail(email: string): string | null {
  const at = email.lastIndexOf("@");
  const domain = email.slice(at + 1).trim().toLowerCase();
  if (at < 1 || REAL.includes(domain)) return null;
  // Gmail has no other endings. For the rest, only endings that are slips of ".com" are changed.
  const ending = domain.replace(/^(gmail|gmial|gmal|gamil)\..+$/, "$1.com").replace(/\.(con|cm|co|om|cim|vom|xom|cpm|comm|cmo|ocm)$/, ".com");
  const meant = REAL.includes(ending) ? ending : PROVIDERS.find((p) => oneSlipApart(ending, p));
  return meant ? `${email.slice(0, at)}@${meant}` : null;
}
