/** توحيد أشكال الحروف حتى يجد «الاقامه» كلمة «الإقامة» */
export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim()

/** كل كلمة في البحث موجودة في النص، بأي ترتيب */
export const matches = (text: string, query: string) => {
  const t = norm(text)
  // «الإقامة» تجد «إقامة»: أداة التعريف لا تغيّر المطلوب
  return norm(query)
    .split(/\s+/)
    .every((w) => t.includes(w.length > 4 ? w.replace(/^ال/, '') : w))
}
