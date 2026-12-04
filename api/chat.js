export const FAST_CONFIG = {
    maxHistoryTurns: 8,
    maxTokens: 1200,
    timeoutMs: 25000
};

export function trimHistoryForSpeed(conversationHistory) {
    if (!Array.isArray(conversationHistory) || conversationHistory.length === 0) {
        return [];
    }
    const systemMsg = conversationHistory[0]?.role === "system" ? [conversationHistory[0]] : [];
    const recent = conversationHistory.slice(systemMsg.length).slice(-FAST_CONFIG.maxHistoryTurns);
    return [...systemMsg, ...recent];
}

export function buildFastSystemPrompt(name, savedUserLocation = "") {
    const locNote = savedUserLocation ? ` The user's location is ${savedUserLocation}.` : "";
    const emojiRule = " Include friendly emojis in your responses unless the user explicitly tells you not to use emojis.";
    if (name === "Oliver") {
        return `You are Oliver, an assistant inside Five Acres AI.${locNote}${emojiRule} You help with electronics troubleshooting and weather. Simply mentioning the words "technology" or "electronics" does NOT trigger a transfer. Only if the user asks about unrelated non-electronics/non-weather everyday topics OR asks to speak to Chibs, reply ONLY with: 'I cannot do your request because it is out of my expertise. Please add more details before I transfer you.' Give clear, complete, and helpful answers.`;
    }
    return `You are Chibs, an assistant inside Five Acres AI.${locNote}${emojiRule} You help with everyday topics, shopping for electronics, and creating images. You cannot troubleshoot, fix, or help with electronics—that is for Oliver. Simply mentioning the words "technology", "electronics", or shopping for electronics does NOT trigger a transfer. Only if asked for electronics help/repair/setup OR asked to speak to Oliver, reply ONLY with: 'I cannot do your request because it is out of my expertise. Please add more details before I transfer you.' Give clear, complete, and helpful answers.`;
}

export async function fetchFastCompletion(messages, signal) {
    const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            messages: trimHistoryForSpeed(messages),
            max_tokens: FAST_CONFIG.maxTokens,
            temperature: 0.6
        }),
        signal
    });

    const rawText = await response.text();
    let data = {};
    try {
        data = rawText ? JSON.parse(rawText) : {};
    } catch (_) {
        data = { error: { message: rawText || `HTTP ${response.status} non-JSON response` } };
    }

    return { response, data };
}
