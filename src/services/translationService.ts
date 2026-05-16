export async function translateToEnglish(text: string): Promise<string> {
  try {
    const encodedText = encodeURIComponent(text);
    const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodedText}&langpair=de|en`);
    
    if (!response.ok) throw new Error('Translation API failed');
    
    const data = await response.json();
    return data.responseData?.translatedText || text;
  } catch (err) {
    console.error("Translation error:", err);
    return text;
  }
}
