/**
 * تنبيه ثابت: المحتوى للمعلومات فقط وليس نصيحة استثمارية.
 */
export function InvestmentDisclaimer() {
  return (
    <p
      className="mx-4 mt-6 mb-28 lg:mb-6 rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-center text-xs leading-relaxed text-zinc-400"
      dir="rtl"
      role="note"
    >
      المحتوى والتحليلات والتوقعات في هذا التطبيق لأغراض معلوماتية وتعليمية فقط، وليست نصيحة
      استثمارية أو توصية بالشراء أو البيع. تداول الذهب ينطوي على مخاطر عالية وقد تخسر رأس مالك.
      قرارك الاستثماري مسؤوليتك.
    </p>
  );
}
