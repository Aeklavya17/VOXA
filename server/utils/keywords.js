// Stop words to filter out - common words that don't carry topic meaning
const STOP_WORDS = new Set([
  'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your',
  'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her',
  'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs',
  'themselves', 'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those',
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'having', 'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if',
  'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for', 'with',
  'about', 'against', 'between', 'through', 'during', 'before', 'after', 'above',
  'below', 'to', 'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under',
  'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why',
  'how', 'all', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's',
  't', 'can', 'will', 'just', 'don', 'should', 'now', 'd', 'll', 'm', 'o', 're',
  've', 'y', 'ain', 'aren', 'couldn', 'didn', 'doesn', 'hadn', 'hasn', 'haven',
  'isn', 'ma', 'mightn', 'mustn', 'needn', 'shan', 'shouldn', 'wasn', 'weren',
  'won', 'wouldn', 'also', 'get', 'got', 'like', 'really', 'much', 'would',
  'could', 'still', 'even', 'going', 'make', 'know', 'think', 'want', 'see',
  'come', 'take', 'good', 'new', 'first', 'last', 'long', 'great', 'little',
  'right', 'look', 'old', 'big', 'one', 'two', 'way', 'day', 'thing', 'man',
  'world', 'life', 'people', 'back', 'well', 'made', 'let', 'say', 'said',
  'lol', 'lmao', 'omg', 'wtf', 'idk', 'imo', 'tbh', 'smh', 'ngl', 'fr',
  'gonna', 'wanna', 'gotta', 'kinda', 'sorta', 'yeah', 'yes', 'hey', 'okay',
  'sure', 'maybe', 'already', 'always', 'never', 'ever', 'every', 'any',
  'many', 'lot', 'lots', 'real', 'put', 'end', 'give', 'use', 'try',
  'need', 'feel', 'tell', 'ask', 'work', 'call', 'keep', 'help', 'talk',
  'turn', 'show', 'play', 'run', 'move', 'live', 'find', 'must', 'might',
  'been', 'went', 'done', 'goes', 'came', 'took', 'gave', 'left', 'set',
  'best', 'worst', 'next', 'part', 'time', 'year', 'post', 'just', 'being',
  'http', 'https', 'www', 'com'
]);

/**
 * Extract meaningful keywords from text content.
 * Returns an array of lowercase keywords (no duplicates).
 */
function extractKeywords(text) {
  if (!text || typeof text !== 'string') return [];

  // Remove URLs
  let cleaned = text.replace(/https?:\/\/\S+/gi, '');
  
  // Extract hashtags and mentions as high-value tokens
  const hashtags = cleaned.match(/#\w+/g) || [];
  const mentions = cleaned.match(/@\w+/g) || [];
  
  // Remove emojis and special characters, keep letters/numbers/spaces
  cleaned = cleaned.replace(/[^\w\s'-]/g, ' ');
  // Normalize whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim().toLowerCase();

  const words = cleaned.split(' ');
  const keywords = new Set([...hashtags.map(h => h.toLowerCase()), ...mentions.map(m => m.toLowerCase())]);

  for (const word of words) {
    // Skip short words, stop words, and pure numbers
    if (word.length < 3) continue;
    if (STOP_WORDS.has(word)) continue;
    if (/^\d+$/.test(word)) continue;
    
    keywords.add(word);
  }

  // Also extract bigrams (two-word phrases) for better topic detection
  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i];
    const w2 = words[i + 1];
    if (w1.length >= 3 && w2.length >= 3 && !STOP_WORDS.has(w1) && !STOP_WORDS.has(w2)) {
      keywords.add(`${w1}_${w2}`);
    }
  }

  return Array.from(keywords);
}

/**
 * Update user interests based on interacted post content.
 * @param {Object} user - Mongoose user document
 * @param {Object} post - Post document
 * @param {number} weightMultiplier - 1 for like, 2 for repost, etc. (negative for unlike)
 */
async function updateUserInterests(user, post, weightMultiplier) {
  const keywords = extractKeywords(post.content || '');

  // Also add location as a keyword if present
  if (post.location) {
    const locationKeywords = extractKeywords(post.location);
    keywords.push(...locationKeywords);
  }

  const interests = user.interests || new Map();

  // Keyword interests
  for (const keyword of keywords) {
    const current = interests.get(keyword) || 0;
    const newVal = current + (weightMultiplier * 1);
    if (newVal <= 0) {
      interests.delete(keyword);
    } else {
      interests.set(keyword, Math.min(newVal, 50)); // Cap at 50 to prevent runaway weights
    }
  }

  // Author interest (prefix with 'author:')
  if (post.author) {
    const authorKey = `author:${post.author._id || post.author}`;
    const currentAuthorWeight = interests.get(authorKey) || 0;
    const newAuthorWeight = currentAuthorWeight + (weightMultiplier * 2);
    if (newAuthorWeight <= 0) {
      interests.delete(authorKey);
    } else {
      interests.set(authorKey, Math.min(newAuthorWeight, 30));
    }
  }

  user.interests = interests;
  await user.save();
}

/**
 * Score a post based on how well it matches user interests.
 * Returns a relevance score (higher = more relevant).
 */
function scorePost(post, userInterests) {
  if (!userInterests || userInterests.size === 0) return 0;

  const keywords = extractKeywords(post.content || '');
  if (post.location) {
    keywords.push(...extractKeywords(post.location));
  }

  let score = 0;
  
  // Keyword matching
  for (const keyword of keywords) {
    const weight = userInterests.get(keyword) || 0;
    score += weight;
  }

  // Author matching
  if (post.author) {
    const authorId = post.author._id || post.author;
    const authorWeight = userInterests.get(`author:${authorId}`) || 0;
    score += (authorWeight * 5); // Authors have high impact
  }

  return score;
}

module.exports = { extractKeywords, updateUserInterests, scorePost };
