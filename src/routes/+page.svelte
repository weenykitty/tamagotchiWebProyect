<script>
	// Runas de Svelte 5 para estado y valores derivados
	const MOODS = ['feliz', 'triste', 'dormido'];

	// Estado reactivo de la mascota
	let mood = $state('feliz');

	const moodToImage = {
		feliz: '/assets/pets/pet1/pet1_smile.png',
		triste: '/assets/pets/pet1/pet1_sad.png',
		dormido: '/assets/pets/pet1/pet1_sleep.png'
	};

	// Imagen de la mascota derivada del estado de ánimo
	let petSrc = $derived(moodToImage[mood]);

	// Íconos de botones (solo diseño)
	const icons = {
		heart: '/assets/icons/heart.svg',
		food: '/assets/icons/food.svg',
		medicine: '/assets/icons/medicine.svg',
		energy: '/assets/icons/energy.svg'
	};

	// --- Estadística: Comida (0-100) ---
	let food = $state(100);
	let foodPercent = $derived(Math.max(0, Math.min(100, food)));

	// --- Estadística: Salud (0-100), depende de comida ---
	let health = $state(100);
	let healthPercent = $derived(Math.max(0, Math.min(100, health)));

	function feed(amount = 10) {
			const before = food;
		food = Math.min(100, food + amount);
		// Si realmente aumentó la comida, recupera salud en la misma cantidad
		if (food > before) {
			health = Math.min(100, health + (food - before));
		}
	}

	// Decremento con el tiempo: si hay comida, baja comida; si comida es 0, baja salud
	$effect(() => {
		const id = setInterval(() => {
			if (typeof document !== 'undefined' && document.hidden) return;
			if (food > 0) {
				food = Math.max(0, food - 5);
			} else {
				health = Math.max(0, health - 5);
			}
		}, 14000);
		return () => clearInterval(id);
	});

	// Lógica de humor según comida (si no está dormido)
	$effect(() => {
		if (mood === 'dormido') return;
		if (foodPercent <= 30) mood = 'triste';
		else if (foodPercent >= 70) mood = 'feliz';
		// entre 31 y 69 mantiene el estado actual
	});
</script>

<section class="wrapper">
	<!-- Escenario con fondo a pantalla del componente -->
	<div class="stage" style="--bg: url('/assets/scenes/livingroom.png')">
		<!-- Mascota centrada con sprite según el estado -->
		<img class="pet" src={petSrc} alt={`mascota ${mood}`} />
	</div>

	<!-- HUD de estadísticas -->
	<div class="hud">
		<div class="stat">
			<img class="stat-icon" src={icons.food} alt="comida" />
			<div class="bar" aria-label="barra de comida" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow={foodPercent}>
				<div class="bar-fill" style={`--w: ${foodPercent}%`}></div>
			</div>
			<span class="bar-label">{foodPercent}%</span>
		</div>

		<div class="stat">
			<img class="stat-icon" src={icons.heart} alt="salud" />
			<div class="bar" aria-label="barra de salud" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow={healthPercent}>
				<div class="bar-fill health" style={`--w: ${healthPercent}%`}></div>
			</div>
			<span class="bar-label">{healthPercent}%</span>
		</div>
	</div>

	<!-- Controles fuera del escenario -->
	<div class="controls">
		<label class="mood-picker">
			Estado:
			<select bind:value={mood}>
				{#each MOODS as m}
					<option value={m}>{m}</option>
				{/each}
			</select>
		</label>

		<div class="buttons">
			<button class="icon" style={`--icon: url('${icons.heart}')`} title="corazón" aria-label="corazón"></button>
			<button class="icon action" onclick={() => feed()} disabled={foodPercent >= 100} style={`--icon: url('${icons.food}')`} title="alimentar" aria-label="alimentar"></button>
			<button class="icon" style={`--icon: url('${icons.medicine}')`} title="medicina" aria-label="medicina"></button>
			<button class="icon" style={`--icon: url('${icons.energy}')`} title="energía" aria-label="energía"></button>
		</div>
	</div>
</section>

<style>
	.wrapper {
		display: grid;
		gap: 1rem;
	}

	.stage {
		position: relative;
		width: 100%;
		max-width: 600px;
		background-image: var(--bg);
		background-size: cover;
		background-position: center;
		border-radius: 16px;
		overflow: hidden;
		box-shadow: 0 8px 24px rgba(0,0,0,0.15);
		image-rendering: pixelated;
		aspect-ratio: 1;
	}

	.pet {
		position: absolute;
		left: 40%;
		bottom: 22%;
		transform: translateX(-50%);
		width: 210px; /* tamaño fijo del personaje */
		image-rendering: crisp-edges;
		image-rendering: pixelated;
		pointer-events: none;
	}

	.controls {
		display: grid;
		gap: 0.75rem;
		align-content: start;
	}

	/* HUD */
	.hud {
		display: grid;
		gap: 0.5rem;
		max-width: 600px;
	}

	.stat {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 0.5rem;
	}

	.stat-icon {
		width: 22px;
		height: 22px;
	}

	.bar {
		position: relative;
		height: 14px;
		border-radius: 999px;
		border: 1px solid #cfcfcf;
		background: linear-gradient(#ffffffcc, #f4f4f4cc);
		overflow: hidden;
	}

	.bar-fill {
		height: 100%;
		width: var(--w, 0%);
		background: linear-gradient(90deg, #7cd992, #4caf50);
		transition: width 300ms ease;
	}

	/* Salud en tonos cálidos */
	.bar-fill.health {
		background: linear-gradient(90deg, #ff9f7c, #f44336);
	}

	.bar-label {
		font-variant-numeric: tabular-nums;
		min-width: 3ch;
		text-align: right;
	}

	.mood-picker select {
		margin-left: 0.5rem;
		padding: 0.35rem 0.5rem;
		border-radius: 8px;
		border: 1px solid #c9c9c9;
		background: #fff;
	}

	.buttons {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.icon {
		width: 46px;
		height: 46px;
		border-radius: 10px;
		border: 1px solid #cfcfcf;
		background: #ffffffcc;
		backdrop-filter: blur(4px);
		background-image: var(--icon);
		background-repeat: no-repeat;
		background-position: center;
		background-size: 70% 70%;
		cursor: default; /* por defecto sin funcionalidad */
	}

	.icon.action { cursor: pointer; }
	.icon.action:active { transform: scale(0.96); }
	.icon[disabled] { opacity: 0.5; cursor: not-allowed; }

	@media (prefers-color-scheme: dark) {
		.icon { background: #1a1a1acc; border-color: #3a3a3a; }
	}
</style>
