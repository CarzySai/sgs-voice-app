// dhash.js - 64-bit 差值哈希
const DHash = {
  async compute(imageSource) {
    const canvas = document.createElement('canvas');
    canvas.width = 9;
    canvas.height = 8;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imageSource, 0, 0, 9, 8);
    const data = ctx.getImageData(0, 0, 9, 8).data;
    const gray = [];
    for (let i = 0; i < data.length; i += 4) {
      gray.push(0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2]);
    }
    let hash = '';
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const left = gray[y * 9 + x];
        const right = gray[y * 9 + x + 1];
        hash += left > right ? '1' : '0';
      }
    }
    return hash;
  },

  hammingDistance(hash1, hash2) {
    let dist = 0;
    for (let i = 0; i < 64; i++) {
      if (hash1[i] !== hash2[i]) dist++;
    }
    return dist;
  },

  findBestMatch(targetHash, fingerprintDb, threshold = 10) {
    let best = null;
    let bestDist = Infinity;
    for (const fp of fingerprintDb) {
      const dist = this.hammingDistance(targetHash, fp.hash);
      if (dist < bestDist) {
        bestDist = dist;
        best = fp;
      }
    }
    return bestDist <= threshold ? { match: best, distance: bestDist } : null;
  },
};

window.DHash = DHash;
