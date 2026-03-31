type CnArg = string | undefined | null | false;

export function cn(...classes: CnArg[]): string {
  return classes.filter(Boolean).join(" ");
}
