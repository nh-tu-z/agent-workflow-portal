export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

/**
 * Reserved FAQ entries list for future documentation and common operational questions.
 * Add items here to automatically populate both the Overview FAQ section and /faq page.
 */
export const FAQ_ITEMS: FaqItem[] = [];
