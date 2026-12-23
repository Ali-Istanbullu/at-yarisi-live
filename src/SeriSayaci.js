/** Seri hediyede TikTok toplam adedi tekrar tekrar yollar; yalnızca yeni eklenen adedi döndürür. */
export class SeriSayaci {
  son = new Map();
  eklenen(anahtar, toplam, seriOlur, bitti) {
    const n = Math.max(Number(toplam) || 1, 1);
    if (!seriOlur) return n;
    const once = this.son.get(anahtar) ?? 0;
    if (bitti) this.son.delete(anahtar);
    else this.son.set(anahtar, Math.max(once, n));
    return Math.max(n - once, 0);
  }
}
