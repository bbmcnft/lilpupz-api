// ==========================
// LilPupzDynamic - Metadata Server (CommonJS + ethers v5)
// ==========================

require("dotenv").config();
const express = require("express");
const { ethers } = require("ethers");
const cors = require("cors");

// Setup server
const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

// ==========================
// Konfigurasi blockchain & kontrak
// ==========================

const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const RPC_URL = process.env.RPC_URL;
const BASE_IMAGE_URL = process.env.BASE_IMAGE_URL || "https://walltreasures.art/assets/preview";

const provider = new ethers.providers.JsonRpcProvider(RPC_URL);

const CONTRACT_ABI = [
  "function tokenTraits(uint256 tokenId) view returns (string,string,string,string,string)",
  "function name() view returns (string)",
];

const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

// ==========================
// Endpoint Metadata
// ==========================

app.get("/metadata/:tokenId", async (req, res) => {
  try {
    const tokenId = req.params.tokenId;

    const traits = await contract.tokenTraits(tokenId);
    const [background, skin, eyes, mouth, head] = traits;

    // Gabungkan gambar hasil kombinasi trait (kalau nanti mau dibuat dinamis)
    const imageUrl = `${BASE_IMAGE_URL}/${background}_${skin}_${eyes}_${mouth}_${head}.png`;

    const metadata = {
      name: `LilPupz #${tokenId}`,
      description: "Dynamic NFT from LilPupz collection with fully customizable traits.",
      image: imageUrl,
      attributes: [
        { trait_type: "Background", value: background },
        { trait_type: "Skin", value: skin },
        { trait_type: "Eyes", value: eyes },
        { trait_type: "Mouth", value: mouth },
        { trait_type: "Head", value: head },
      ],
    };

    res.json(metadata);
    console.log(`✅ Metadata generated for token ${tokenId}`);
  } catch (err) {
    console.error("❌ Error fetching metadata:", err.message);
    res.status(500).json({ error: "Failed to fetch metadata" });
  }
});

// ==========================
// Jalankan server
// ==========================

app.listen(PORT, () => {
  console.log(`🚀 LilPupz Metadata Server running on http://localhost:${PORT}`);
  console.log(`🔗 Try: http://localhost:${PORT}/metadata/1`);
});
