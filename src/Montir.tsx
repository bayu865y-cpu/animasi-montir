import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, SHOT_REAL, WORDS, END_REAL} from '../timing';

// ---------------------------------------------------------------------------
// Montir Penolak Order Mahal — Remotion 2D murni, vertikal 1080x1920 (9:16).
// Kostum mengikuti kit kampung (CHARACTERS_KAMPUNG.md):
//   montir     = topi oranye + overall hijau lumut + kumis
//   koordinator = kemeja biru + dasi biru tua + kumis, lelah
//   pelanggan  = baju biru + kacamata (pelanggan motor baru)
//   rudi       = topi kuning + rompi ungu (ojol pengantre)
// Gaya A (dissolve/long-take) dari WORKFLOW_REFERENSI_19.md §2:
// shot 2,7-6,1 detik, push-in default, kamera tidak pernah diam.
// ---------------------------------------------------------------------------

type CharDef = {
	name: string;
	role: string;
	color: string;
	hat: 'orange' | 'yellow' | 'none';
	mustache: boolean;
	glasses: boolean;
	x: number; // posisi kiri (px) figur, lebar figur 170
	y: number;
	expr: 'tenang' | 'geleng' | 'marah' | 'kaget' | 'lelah' | 'serius' | 'senyum' | 'mengintip' | 'bangga' | 'kesal';
};

type ShotDef = {
	id: string;
	title: string;
	subtitle: string;
	label: string;
	subLabel: string;
	bg: string;
	ground: string;
	chars: CharDef[];
	motor: 'none' | 'baru' | 'biasa' | 'blong';
	brake: boolean;
	queue: boolean;
	workshop: boolean;
	clock?: string;
};

const MONTIR: Omit<CharDef, 'x' | 'y' | 'expr'> = {
	name: 'Montir',
	role: 'bengkel',
	color: '#556b2f',
	hat: 'orange',
	mustache: true,
	glasses: false,
};
const KOORD: Omit<CharDef, 'x' | 'y' | 'expr'> = {
	name: 'Koordinator',
	role: 'pangkalan',
	color: '#2a5f9a',
	hat: 'none',
	mustache: true,
	glasses: false,
};
const PELANGGAN: Omit<CharDef, 'x' | 'y' | 'expr'> = {
	name: 'Pelanggan',
	role: 'motor baru',
	color: '#2980b9',
	hat: 'none',
	mustache: false,
	glasses: true,
};
const RUDI: Omit<CharDef, 'x' | 'y' | 'expr'> = {
	name: 'Rudi',
	role: 'ojol · antre',
	color: '#7b2fbe',
	hat: 'yellow',
	mustache: false,
	glasses: false,
};

const SHOTS: ShotDef[] = [
	{
		id: 'hook',
		title: '1 · HOOK',
		subtitle: 'Montir ini menolak pelanggan yang bayar paling mahal — tapi antreannya paling panjang.',
		label: 'TOLAK YANG MAHAL',
		subLabel: 'ANTREAN PALING PANJANG',
		bg: '#7ec8e3',
		ground: '#5b8c5a',
		chars: [
			{...MONTIR, x: 180, y: 720, expr: 'geleng'},
			{...PELANGGAN, x: 730, y: 720, expr: 'kaget'},
			{...RUDI, x: 455, y: 780, expr: 'tenang'},
		],
		motor: 'baru',
		brake: false,
		queue: true,
		workshop: true,
	},
	{
		id: 'tokoh',
		title: '2 · TOKOH',
		subtitle: 'Namanya tidak ada yang tahu. Bengkelnya selalu penuh sejak jam tujuh pagi.',
		label: 'BENGKEL JAYA ABADI',
		subLabel: 'PENUH SEJAK 07:00',
		bg: '#8fd0e8',
		ground: '#5b8c5a',
		chars: [
			{...MONTIR, x: 300, y: 720, expr: 'tenang'},
			{...RUDI, x: 640, y: 760, expr: 'senyum'},
		],
		motor: 'biasa',
		brake: false,
		queue: true,
		workshop: true,
		clock: '07:00',
	},
	{
		id: 'korban1',
		title: '3 · KORBAN 1',
		subtitle: 'Pelanggan bawa motor baru, minta servis kilat, bayar dua kali lipat. Montir cuma geleng.',
		label: 'SERVIS KILAT',
		subLabel: 'BAYAR 2X LIPAT — DITOLAK',
		bg: '#f2c14e',
		ground: '#6b7c8c',
		chars: [
			{...PELANGGAN, x: 200, y: 720, expr: 'kesal'},
			{...MONTIR, x: 710, y: 720, expr: 'geleng'},
		],
		motor: 'baru',
		brake: false,
		queue: false,
		workshop: true,
	},
	{
		id: 'korban2',
		title: '4 · KORBAN 2',
		subtitle: 'Koordinator pangkalan sampai marah: bengkel ini sombong, menolak rezeki.',
		label: 'SOMBONG?',
		subLabel: 'MENOLAK REZEKI',
		bg: '#e88a5a',
		ground: '#6b7c8c',
		chars: [
			{...KOORD, x: 200, y: 720, expr: 'marah'},
			{...MONTIR, x: 710, y: 720, expr: 'tenang'},
		],
		motor: 'none',
		brake: false,
		queue: false,
		workshop: true,
	},
	{
		id: 'bukti',
		title: '5 · BUKTI',
		subtitle: 'Papan harganya jelas: servis cuma lima puluh ribu. Tapi antrean tetap mengular sampai ke jalan.',
		label: 'SERVIS 50RB',
		subLabel: 'ANTREAN SAMPAI JALAN',
		bg: '#a8d8ea',
		ground: '#5b8c5a',
		chars: [
			{...RUDI, x: 200, y: 760, expr: 'lelah'},
			{...PELANGGAN, x: 710, y: 760, expr: 'lelah'},
			{...MONTIR, x: 455, y: 700, expr: 'tenang'},
		],
		motor: 'biasa',
		brake: false,
		queue: true,
		workshop: true,
	},
	{
		id: 'selidik',
		title: '6 · SELIDIK',
		subtitle: 'Akhirnya koordinator membuntuti montir itu seharian.',
		label: 'DIBUNTUTI',
		subLabel: 'SEHARIAN PENUH',
		bg: '#9b8fd0',
		ground: '#5b8c5a',
		chars: [
			{...KOORD, x: 180, y: 760, expr: 'mengintip'},
			{...MONTIR, x: 700, y: 720, expr: 'serius'},
		],
		motor: 'biasa',
		brake: false,
		queue: false,
		workshop: false,
	},
	{
		id: 'temu',
		title: '7 · KETEMU',
		subtitle: 'Ternyata montir itu tidak pernah mengecek mesin dulu. Yang dia cek pertama, remnya.',
		label: 'CEK REM DULU',
		subLabel: 'BUKAN MESIN',
		bg: '#e74c3c',
		ground: '#3d3d3d',
		chars: [
			{...MONTIR, x: 200, y: 700, expr: 'serius'},
			{...KOORD, x: 710, y: 700, expr: 'kaget'},
		],
		motor: 'none',
		brake: true,
		queue: false,
		workshop: true,
	},
	{
		id: 'penjelasan',
		title: '8 · PENJELASAN',
		subtitle: 'Rem sehat, dia tolak. Rem blong, dia terima — walau yang punya tidak punya uang.',
		label: 'REM SEHAT: TOLAK',
		subLabel: 'REM BLONG: TERIMA',
		bg: '#27ae60',
		ground: '#3d3d3d',
		chars: [
			{...MONTIR, x: 455, y: 640, expr: 'bangga'},
			{...PELANGGAN, x: 180, y: 780, expr: 'kaget'},
			{...KOORD, x: 730, y: 780, expr: 'tenang'},
		],
		motor: 'blong',
		brake: true,
		queue: false,
		workshop: true,
	},
	{
		id: 'akhir',
		title: '9 · AKHIR',
		subtitle: 'Soalnya, kata montir, motor yang remnya blong itu bisa membunuh orang di jalan.',
		label: 'REM BLONG',
		subLabel: 'BISA MEMBUNUH ORANG',
		bg: '#34495e',
		ground: '#2c3e50',
		chars: [
			{...MONTIR, x: 300, y: 720, expr: 'serius'},
			{...PELANGGAN, x: 640, y: 760, expr: 'kaget'},
		],
		motor: 'blong',
		brake: false,
		queue: false,
		workshop: false,
	},
	{
		id: 'end',
		title: '10 · CALLBACK',
		subtitle: 'Besoknya pelanggan mahal itu datang lagi. Montir tetap menolak servis kilatnya — kecuali remnya blong.',
		label: 'DATANG LAGI',
		subLabel: 'TETAP DITOLAK',
		bg: '#7ec8e3',
		ground: '#5b8c5a',
		chars: [
			{...PELANGGAN, x: 200, y: 720, expr: 'kesal'},
			{...MONTIR, x: 710, y: 720, expr: 'senyum'},
			{...RUDI, x: 455, y: 800, expr: 'senyum'},
		],
		motor: 'baru',
		brake: false,
		queue: true,
		workshop: true,
	},
];

const SHOT_ORDER = SHOTS.map((s) => s.id);
const TOTAL_FRAMES = 1530;

function currentShotIndex(t: number): number {
	let idx = 0;
	for (let i = 0; i < SHOT_ORDER.length; i++) {
		if (t >= SHOT_REAL[SHOT_ORDER[i]]) {
			idx = i;
		}
	}
	return idx;
}

const OUTLINE = '0 3px 0 #000, 3px 0 0 #000, -3px 0 0 #000, 0 -3px 0 #000, 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000';

const Character: React.FC<{def: CharDef; frame: number; index: number}> = ({def, frame, index}) => {
	const {fps} = useVideoConfig();
	const entrance = spring({frame: frame - index * 6, fps, config: {damping: 12}});
	const y = interpolate(entrance, [0, 1], [60, 0]);
	const opacity = interpolate(entrance, [0, 1], [0, 1]);
	const shake = def.expr === 'geleng' ? Math.sin(frame * 0.35) * 0.14 : 0;
	const bob = Math.sin((frame / FPS) * 1.6 + index) * 3;
	return (
		<div
			style={{
				position: 'absolute',
				left: def.x,
				top: def.y + y + bob,
				width: 170,
				textAlign: 'center',
				opacity,
			}}
		>
			{/* kepala */}
			<div
				style={{
					width: 110,
					height: 110,
					borderRadius: '50%',
					backgroundColor: '#fff7e8',
					border: '5px solid #222',
					margin: '0 auto',
					position: 'relative',
					transform: `rotate(${shake}rad)`,
				}}
			>
				{/* topi */}
				{def.hat !== 'none' ? (
					<div
						style={{
							position: 'absolute',
							left: -4,
							top: -26,
							width: 118,
							height: 34,
							borderRadius: '60px 60px 8px 8px',
							backgroundColor: def.hat === 'orange' ? '#e8662a' : '#f2c230',
							border: '4px solid #222',
						}}
					/>
				) : null}
				{/* alis marah */}
				{def.expr === 'marah' ? (
					<>
						<div style={{position: 'absolute', left: 18, top: 34, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(24deg)', borderRadius: 3}} />
						<div style={{position: 'absolute', right: 18, top: 34, width: 26, height: 6, backgroundColor: '#222', transform: 'rotate(-24deg)', borderRadius: 3}} />
					</>
				) : null}
				{/* mata */}
				{def.expr === 'mengintip' ? (
					<>
						<div style={{position: 'absolute', left: 24, top: 44, width: 12, height: 12, borderRadius: '50%', backgroundColor: '#222'}} />
						<div style={{position: 'absolute', right: 24, top: 44, width: 26, height: 4, backgroundColor: '#222', borderRadius: 2}} />
					</>
				) : (
					<>
						<div style={{position: 'absolute', left: 26, top: 42, width: def.expr === 'kaget' ? 14 : 11, height: def.expr === 'kaget' ? 16 : 11, borderRadius: '50%', backgroundColor: '#222'}} />
						<div style={{position: 'absolute', right: 26, top: 42, width: def.expr === 'kaget' ? 14 : 11, height: def.expr === 'kaget' ? 16 : 11, borderRadius: '50%', backgroundColor: '#222'}} />
					</>
				)}
				{/* kacamata */}
				{def.glasses ? (
					<div style={{position: 'absolute', left: 14, top: 38, width: 82, height: 26, border: '3px solid #222', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.25)'}} />
				) : null}
				{/* kumis */}
				{def.mustache ? (
					<div style={{position: 'absolute', left: 30, top: 66, width: 50, height: 10, backgroundColor: '#222', borderRadius: '0 0 20px 20px'}} />
				) : null}
				{/* mulut */}
				{def.expr === 'kaget' ? (
					<div style={{position: 'absolute', left: 46, top: 76, width: 18, height: 22, borderRadius: '50%', backgroundColor: '#222'}} />
				) : def.expr === 'marah' || def.expr === 'kesal' ? (
					<div style={{position: 'absolute', left: 36, top: 78, width: 38, height: 10, borderTop: '4px solid #222', borderRadius: '20px 20px 0 0'}} />
				) : def.expr === 'lelah' ? (
					<div style={{position: 'absolute', left: 40, top: 82, width: 30, height: 4, backgroundColor: '#222', borderRadius: 2}} />
				) : (
					<div style={{position: 'absolute', left: 36, top: 76, width: 38, height: 16, borderBottom: '4px solid #222', borderRadius: '0 0 24px 24px'}} />
				)}
				{/* keringat / lelah */}
				{def.expr === 'lelah' ? (
					<div style={{position: 'absolute', left: -8, top: 10, width: 14, height: 18, borderRadius: '50%', backgroundColor: '#5dade2'}} />
				) : null}
			</div>
			{/* badan */}
			<div
				style={{
					width: 130,
					height: 140,
					borderRadius: '20px 20px 10px 10px',
					backgroundColor: def.color,
					border: '4px solid #222',
					margin: '-10px auto 0',
					opacity: 0.95,
					position: 'relative',
				}}
			>
				{def.name === 'Koordinator' ? (
					<div style={{position: 'absolute', left: 56, top: 0, width: 18, height: 70, backgroundColor: '#1a2f4a'}} />
				) : null}
				{def.name === 'Montir' ? (
					<div style={{position: 'absolute', left: 15, top: 14, width: 100, height: 34, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 8, color: '#fff', fontSize: 18, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						MONTIR
					</div>
				) : null}
			</div>
			{/* label nama */}
			<div
				style={{
					marginTop: 10,
					backgroundColor: 'rgba(0,0,0,0.7)',
					color: '#fff',
					borderRadius: 10,
					padding: '8px 6px',
					fontSize: 22,
					fontWeight: 800,
					lineHeight: 1.15,
				}}
			>
				{def.name}
				<div style={{fontSize: 15, fontWeight: 500, color: '#facc15'}}>{def.role}</div>
			</div>
		</div>
	);
};

const Motor: React.FC<{variant: 'baru' | 'biasa' | 'blong'; x: number; y: number; frame: number; small?: boolean}> = ({variant, x, y, frame, small}) => {
	const bob = Math.sin((frame / FPS) * 2) * (small ? 1 : 3);
	const w = small ? 150 : 340;
	const color = variant === 'baru' ? '#2a5f9a' : variant === 'blong' ? '#c0392b' : '#3f9a8c';
	return (
		<div style={{position: 'absolute', left: x, top: y + bob}}>
			<div style={{width: w, height: small ? 34 : 72, backgroundColor: color, borderRadius: 16, border: '4px solid #fff', position: 'relative'}}>
				<div style={{position: 'absolute', left: w * 0.18, top: small ? -16 : -40, width: w * 0.5, height: small ? 18 : 46, backgroundColor: color, borderRadius: '16px 16px 0 0', border: '4px solid #fff', borderBottom: 'none'}} />
				<div style={{position: 'absolute', left: w * 0.24, top: small ? -10 : -30, width: w * 0.2, height: small ? 12 : 30, backgroundColor: '#bfe8ff', borderRadius: 6}} />
				{variant === 'baru' && !small ? (
					<div style={{position: 'absolute', right: -14, top: -52, backgroundColor: '#facc15', color: '#111', fontSize: 22, fontWeight: 900, borderRadius: 8, padding: '4px 10px'}}>BARU</div>
				) : null}
				{variant === 'blong' && !small ? (
					<div style={{position: 'absolute', right: -14, top: -52, backgroundColor: '#e74c3c', color: '#fff', fontSize: 22, fontWeight: 900, borderRadius: 8, padding: '4px 10px'}}>REM BLONG!</div>
				) : null}
			</div>
			<div style={{position: 'absolute', left: w * 0.1, top: small ? 30 : 64, width: small ? 26 : 56, height: small ? 26 : 56, borderRadius: '50%', backgroundColor: '#111', border: '5px solid #888'}} />
			<div style={{position: 'absolute', right: w * 0.1, top: small ? 30 : 64, width: small ? 26 : 56, height: small ? 26 : 56, borderRadius: '50%', backgroundColor: '#111', border: '5px solid #888'}} />
		</div>
	);
};

const BrakeDisc: React.FC<{frame: number}> = ({frame}) => {
	const pulse = 1 + 0.06 * Math.sin((frame / FPS) * Math.PI * 2 * 1.5);
	const blink = Math.floor(frame / 8) % 2 === 0 ? 1 : 0.3;
	return (
		<div
			style={{
				position: 'absolute',
				left: 350,
				top: 990,
				width: 380,
				height: 380,
				transform: `scale(${pulse})`,
				textAlign: 'center',
			}}
		>
			<div
				style={{
					width: 380,
					height: 380,
					borderRadius: '50%',
					backgroundColor: '#c0c6cc',
					border: '10px solid #222',
					margin: '0 auto',
					position: 'relative',
				}}
			>
				<div style={{position: 'absolute', left: '50%', top: '50%', width: 130, height: 130, borderRadius: '50%', backgroundColor: '#5b6b7c', border: '6px solid #222', transform: 'translate(-50%, -50%)'}} />
				{[0, 60, 120, 180, 240, 300].map((deg) => (
					<div
						key={deg}
						style={{
							position: 'absolute',
							left: '50%',
							top: '50%',
							width: 26,
							height: 26,
							borderRadius: '50%',
							backgroundColor: '#222',
							transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-150px)`,
						}}
					/>
				))}
				<div style={{position: 'absolute', right: 18, top: 60, width: 70, height: 110, backgroundColor: '#e74c3c', borderRadius: 12, border: '4px solid #222', opacity: blink}} />
			</div>
		</div>
	);
};

export const Montir: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const shotIdx = currentShotIndex(t);
	const shot = SHOTS[shotIdx];
	const shotStart = SHOT_REAL[shot.id];
	const shotEnd = shotIdx + 1 < SHOTS.length ? SHOT_REAL[SHOTS[shotIdx + 1].id] : END_REAL;
	const shotLenFrames = Math.max(1, Math.round((shotEnd - shotStart) * FPS));
	const localFrame = frame - Math.round(shotStart * FPS);
	const boardScale = spring({frame: localFrame, fps, config: {damping: 10}});

	// Kamera: push-in terus-menerus di tiap shot (scale 1.00 -> 1.07), tidak pernah diam.
	const camScale = interpolate(localFrame, [0, shotLenFrames], [1.0, 1.07]);
	const camPan = interpolate(localFrame, [0, shotLenFrames], [0, -14]);

	// Caption: 1 kata per tampilan, kata aktif kuning tebal, ~70% tinggi frame.
	const activeWord = WORDS.find((w) => t >= w[1] && t <= w[2]);
	const lastSpoken = [...WORDS].reverse().find((w) => t > w[2]);
	const captionWord = activeWord ?? lastSpoken;
	const shotWords = WORDS.filter((w) => w[1] >= shotStart && w[1] < shotEnd);
	const cloudX = (frame * 0.6) % 1200;

	const mm = Math.floor(t / 60);
	const ss = Math.floor(t % 60);
	const timecode = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
	const totalMm = Math.floor(END_REAL / 60);
	const totalSs = Math.floor(END_REAL % 60);
	const totalCode = `${String(totalMm).padStart(2, '0')}:${String(totalSs).padStart(2, '0')}`;

	return (
		<AbsoluteFill style={{backgroundColor: '#111827', fontFamily: 'Arial, Helvetica, sans-serif', overflow: 'hidden'}}>
			{/* === LAPISAN DUNIA (ikut push-in kamera) === */}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					transform: `scale(${camScale}) translateX(${camPan}px)`,
					transformOrigin: '540px 960px',
				}}
			>
				<div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${shot.bg} 0%, ${shot.bg} 62%, ${shot.ground} 62%, ${shot.ground} 100%)`}} />
				{/* matahari + awan bergerak */}
				<div style={{position: 'absolute', left: 880, top: 90, width: 110, height: 110, borderRadius: '50%', backgroundColor: '#fde68a'}} />
				<div style={{position: 'absolute', left: 120 + cloudX * 0.2, top: 130, width: 180, height: 46, borderRadius: 23, backgroundColor: 'rgba(255,255,255,0.75)'}} />
				<div style={{position: 'absolute', left: 620 - cloudX * 0.15, top: 210, width: 150, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.6)'}} />
				{/* bangunan sisi */}
				<div style={{position: 'absolute', left: 36, top: 420, width: 120, height: 420, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 8}} />
				<div style={{position: 'absolute', right: 36, top: 400, width: 120, height: 440, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8}} />
				{/* papan bengkel */}
				{shot.workshop ? (
					<div
						style={{
							position: 'absolute',
							left: 90,
							top: 170,
							width: 900,
							height: 110,
							backgroundColor: '#2a5f9a',
							border: '5px solid #fff',
							borderRadius: 14,
							color: '#fff',
							fontSize: 48,
							fontWeight: 900,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							letterSpacing: 2,
						}}
					>
						BENGKEL JAYA ABADI
					</div>
				) : null}
				{/* jalan */}
				<div style={{position: 'absolute', left: 0, right: 0, top: 1180, height: 12, backgroundColor: 'rgba(255,255,255,0.7)'}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: 1330, height: 8, backgroundColor: 'rgba(255,255,255,0.45)'}} />

				{/* karakter */}
				{shot.chars.map((c, i) => (
					<Character key={c.name + i} def={c} frame={localFrame} index={i} />
				))}

				{/* motor hero — tidak ditampilkan bila ada antrean (antrean sudah menunjukkan motor) */}
				{shot.motor !== 'none' && !shot.queue ? <Motor variant={shot.motor} x={370} y={1620} frame={frame} /> : null}

				{/* antrean motor */}
				{shot.queue ? (
					<>
						<Motor variant="biasa" x={90} y={1700} frame={frame} small />
						<Motor variant="biasa" x={300} y={1700} frame={frame + 12} small />
						<Motor variant="biasa" x={510} y={1700} frame={frame + 24} small />
						<Motor variant="biasa" x={720} y={1700} frame={frame + 36} small />
						<div style={{position: 'absolute', left: 340, top: 1640, color: '#fff', fontSize: 26, fontWeight: 900, textShadow: '0 2px 6px rgba(0,0,0,0.8)'}}>
							ANTREAN MOTOR
						</div>
					</>
				) : null}

				{/* cakram rem hero */}
				{shot.brake ? <BrakeDisc frame={frame} /> : null}

				{/* jam (shot tokoh) */}
				{shot.clock ? (
					<div style={{position: 'absolute', right: 32, top: 96, backgroundColor: '#111', color: '#facc15', fontSize: 36, fontWeight: 900, borderRadius: 12, padding: '8px 16px'}}>
						{shot.clock}
					</div>
				) : null}
			</div>

			{/* === UI (tidak ikut zoom kamera — teks tetap tajam HD) === */}
			<div style={{position: 'absolute', left: 32, top: 28, backgroundColor: 'rgba(0,0,0,0.72)', color: '#fff', borderRadius: 12, padding: '12px 18px', fontSize: 28, fontWeight: 900}}>
				{shot.title}
				<span style={{marginLeft: 14, fontSize: 20, fontWeight: 600, color: '#facc15'}}>{timecode} / {totalCode}</span>
			</div>
			<div style={{position: 'absolute', right: 32, top: 28, backgroundColor: 'rgba(0,0,0,0.72)', color: '#fff', borderRadius: 12, padding: '12px 18px', fontSize: 22, fontWeight: 700}}>
				Frame {frame} / {TOTAL_FRAMES}
			</div>

			{/* papan harga / status */}
			<div
				style={{
					position: 'absolute',
					left: 150,
					top: 330,
					width: 780,
					backgroundColor: '#142642',
					border: '5px solid #facc15',
					borderRadius: 16,
					textAlign: 'center',
					padding: '18px 12px',
					transform: `scale(${interpolate(boardScale, [0, 1], [0.7, 1])})`,
				}}
			>
				<div style={{color: '#facc15', fontSize: 52, fontWeight: 900, lineHeight: 1.05}}>{shot.label}</div>
				<div style={{color: '#fff', fontSize: 34, fontWeight: 800, lineHeight: 1.15}}>{shot.subLabel}</div>
			</div>

			{/* narasi shot */}
			<div style={{position: 'absolute', left: 48, right: 48, top: 520, textAlign: 'center', color: '#fff', fontSize: 30, fontWeight: 700, lineHeight: 1.3, textShadow: '0 2px 8px rgba(0,0,0,0.75)'}}>{shot.subtitle}</div>

			{/* caption: 1 kata per tampilan, ~70% tinggi frame (1344px) */}
			<div style={{position: 'absolute', left: 40, right: 40, top: 1290, textAlign: 'center'}}>
				{captionWord ? (
					<span
						style={{
							color: activeWord ? '#facc15' : '#d1d5db',
							fontSize: 96,
							fontWeight: 900,
							textShadow: OUTLINE + ', 0 6px 18px rgba(0,0,0,0.6)',
							lineHeight: 1.1,
						}}
					>
						{captionWord[0]}
					</span>
				) : null}
			</div>

			{/* strip kata shot (konteks karaoke) */}
			<div
				style={{
					position: 'absolute',
					left: 48,
					right: 48,
					top: 1420,
					textAlign: 'center',
					lineHeight: 1.6,
				}}
			>
				{shotWords.map(([word, start, end]) => {
					const active = t >= start && t <= end;
					const spoken = t > end;
					return (
						<span
							key={`${word}-${start}`}
							style={{
								display: 'inline-block',
								color: active ? '#facc15' : spoken ? '#d1d5db' : '#ffffff',
								fontSize: active ? 34 : 28,
								fontWeight: active ? 900 : 600,
								marginRight: 10,
								textShadow: '0 2px 6px rgba(0,0,0,0.8)',
							}}
						>
							{word}
						</span>
					);
				})}
			</div>

			{/* progress bar */}
			<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 20, backgroundColor: 'rgba(0,0,0,0.6)'}}>
				<div style={{width: `${(frame / TOTAL_FRAMES) * 100}%`, height: '100%', backgroundColor: '#facc15'}} />
			</div>
			<div style={{position: 'absolute', left: 48, bottom: 34, color: '#fff', fontSize: 20, fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.8)'}}>
				ANIMASI MONTIR · 51,0 detik · 10 shot · 1080×1920
			</div>
		</AbsoluteFill>
	);
};
