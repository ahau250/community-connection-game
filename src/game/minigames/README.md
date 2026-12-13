# Product Experiences

The Phase 3 product experiences use the stable Phase 2 minigame IDs and the existing `MinigameFramework` result contract. Their fictional content lives in `src/game/content/ProductExperienceContent.ts`; Phaser presentation and selection state live in `CommunityConnectionMinigamePanel.ts`.

Townica, Data Diamonds, Commercial Prospecting, and Giving Stories remain lightweight placeholder interfaces. Commercial Prospecting is a neutral report, not assigned to a product family. Keep these panels separate from world navigation and preserve the existing success/retry/cancel event behavior.