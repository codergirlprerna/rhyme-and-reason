export const getRankFromXP = (xp) => {
  if (xp >= 600) return { title: "🔥 Arena Legend", color: "text-red-400" };
  if (xp >= 300) return { title: "💎 Platinum Lyricist", color: "text-blue-400" };
  if (xp >= 150) return { title: "🥇 Gold Verser", color: "text-yellow-400" };
  if (xp >= 50) return { title: "🥈 Silver Bard", color: "text-gray-300" };
  return { title: "🥉 Bronze Poet", color: "text-orange-400" };
};