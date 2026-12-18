export interface CertificateParams {
  teamName: string;
  modeLabel: string;
  missionScore: number;
  correctCount: number;
  totalRoles: number;
  undakUsukScore: number;
  lemesCount: number;
  totalTurns: number;
  isDutaTatakrama: boolean;
  dateText: string;
}

export function renderCertificateDataUrl(params: CertificateParams): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Outer deep mahogany frame
  ctx.fillStyle = '#18100B';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner warm cream parchment
  ctx.fillStyle = '#FAF3E3';
  ctx.fillRect(54, 54, canvas.width - 108, canvas.height - 108);

  // Gold double border inside parchment
  ctx.strokeStyle = '#C4923E';
  ctx.lineWidth = 4;
  ctx.strokeRect(78, 78, canvas.width - 156, canvas.height - 156);

  ctx.strokeStyle = 'rgba(196, 146, 62, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(92, 92, canvas.width - 184, canvas.height - 184);

  // Corner diamonds
  const corners: [number, number][] = [
    [92, 92],
    [canvas.width - 92, 92],
    [92, canvas.height - 92],
    [canvas.width - 92, canvas.height - 92],
  ];
  ctx.fillStyle = '#C4923E';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Top Sundanese Kujang crest circle
  ctx.beginPath();
  ctx.arc(800, 185, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#1F150F';
  ctx.fill();
  ctx.strokeStyle = '#C4923E';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(800, 155);
  ctx.bezierCurveTo(811, 170, 815, 184, 807, 201);
  ctx.bezierCurveTo(804, 207, 802, 212, 800, 217);
  ctx.bezierCurveTo(798, 212, 793, 207, 791, 201);
  ctx.bezierCurveTo(785, 188, 791, 173, 800, 155);
  ctx.fillStyle = '#D9A956';
  ctx.fill();

  // Header Typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B6220';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MISI NARASUMBER MISTERIUS · HOT SEAT UNDAK USUK BASA SUNDA', 800, 268);

  ctx.fillStyle = '#1D130D';
  ctx.font = '700 62px "Fraunces", Georgia, serif';
  ctx.fillText('SERTIFIKAT PENGHARGAAN', 800, 342);

  // Subtle divider line
  ctx.strokeStyle = '#C4923E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(540, 372);
  ctx.lineTo(1060, 372);
  ctx.stroke();

  ctx.fillStyle = '#5B4938';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Diberikan dengan hormat kepada:', 800, 434);

  // Recipient Name
  ctx.fillStyle = '#1D130D';
  ctx.font = '700 54px "Fraunces", Georgia, serif';
  ctx.fillText(params.teamName, 800, 508);

  ctx.fillStyle = '#7A561B';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  const badgeText = params.isDutaTatakrama
    ? `Mode ${params.modeLabel}  ·  Predikat Utama: Duta Tatakrama Basa Sunda`
    : `Mode ${params.modeLabel}  ·  Penanya Unggul Basa Sunda`;
  ctx.fillText(badgeText, 800, 558);

  // Achievement Description
  ctx.fillStyle = '#3E3024';
  ctx.font = '400 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Telah menuntaskan wawancara investigasi terhadap 5 Narasumber Misterius Tatar Sunda',
    800,
    626
  );
  ctx.fillText(
    'dengan capaian kelulusan di atas ambang batas (Skor Peran Rahasia > 60).',
    800,
    662
  );

  // Score Summary Boxes
  const boxY = 720;
  const boxW = 340;
  const boxH = 128;
  const boxes = [
    {
      x: 240,
      label: 'SKOR PERAN RAHASIA',
      value: `${params.missionScore} / 100`,
      sub: `${params.correctCount} dari ${params.totalRoles} peran benar (×20 poin)`,
    },
    {
      x: 630,
      label: 'POIN UNDAK USUK',
      value: `${params.undakUsukScore} Poin`,
      sub: `${params.lemesCount}/${params.totalTurns} giliran basa lemes tepat`,
    },
    {
      x: 1020,
      label: 'STATUS KELULUSAN',
      value: 'LULUS',
      sub: 'Memenuhi syarat sertifikat (> 60)',
    },
  ];

  for (const box of boxes) {
    ctx.fillStyle = '#F2E7CF';
    ctx.fillRect(box.x, boxY, boxW, boxH);
    ctx.strokeStyle = 'rgba(196, 146, 62, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(box.x, boxY, boxW, boxH);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#7A561B';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(box.label, box.x + boxW / 2, boxY + 34);

    ctx.fillStyle = '#1D130D';
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillText(box.value, box.x + boxW / 2, boxY + 78);

    ctx.fillStyle = '#5B4938';
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(box.sub, box.x + boxW / 2, boxY + 108);
  }

  // Footer signatures
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5B4938';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Diterbitkan pada ${params.dateText}`, 140, 956);
  ctx.fillStyle = '#1D130D';
  ctx.font = '600 22px "Fraunces", Georgia, serif';
  ctx.fillText('Pembelajaran Bahasa Sunda SMA Kelas 11', 140, 992);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#7A561B';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VERIFIKASI ASESMEN GAME', 1460, 956);
  ctx.fillStyle = '#1D130D';
  ctx.font = '600 22px "Fraunces", Georgia, serif';
  ctx.fillText('Guru Pengampu / Host Kelas', 1460, 992);

  return canvas.toDataURL('image/png');
}

export function downloadCertificatePng(params: CertificateParams): void {
  const dataUrl = renderCertificateDataUrl(params);
  if (!dataUrl) return;
  const safeName = params.teamName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `sertifikat-misi-narasumber-${safeName || 'peserta'}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
