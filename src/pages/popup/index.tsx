import { render } from "preact";
import { useEffect, useState } from "preact/hooks";

const Popup = () => {
	const [speed, setSpeed] = useState(2.0);
	const [duration, setDuration] = useState(500);
	const [isEditingSpeed, setIsEditingSpeed] = useState(false);
	const [isEditingDuration, setIsEditingDuration] = useState(false);

	// Load settings from Chrome storage
	useEffect(() => {
		chrome.storage.sync.get(["FAST_FORWARD_SPEED", "duration"], (result) => {
			if (result.FAST_FORWARD_SPEED !== undefined)
				setSpeed(result.FAST_FORWARD_SPEED);
			if (result.LONG_PRESS_DURATION !== undefined)
				setDuration(result.LONG_PRESS_DURATION);
		});
	}, []);

	// Save settings to Chrome storage
	const saveSettings = (newSpeed: number, newDuration: number) => {
		chrome.storage.sync.set({
			FAST_FORWARD_SPEED: newSpeed,
			LONG_PRESS_DURATION: newDuration,
		});
	};

	// Speed handlers
	const incrementSpeed = () => {
		const newSpeed = Math.min(speed + 0.1, 3.0);
		setSpeed(Math.round(newSpeed * 10) / 10);
		saveSettings(Math.round(newSpeed * 10) / 10, duration);
	};

	const decrementSpeed = () => {
		const newSpeed = Math.max(speed - 0.1, 0.1);
		setSpeed(Math.round(newSpeed * 10) / 10);
		saveSettings(Math.round(newSpeed * 10) / 10, duration);
	};

	const handleSpeedChange = (e: Event) => {
		const value = parseFloat((e.target as HTMLInputElement).value);
		if (!Number.isNaN(value) && value >= 0.1 && value <= 3.0) {
			setSpeed(Math.round(value * 10) / 10);
			saveSettings(Math.round(value * 10) / 10, duration);
		}
	};

	// Duration handlers
	const incrementDuration = () => {
		const newDuration = Math.min(duration + 50, 1000);
		setDuration(newDuration);
		saveSettings(speed, newDuration);
	};

	const decrementDuration = () => {
		const newDuration = Math.max(duration - 50, 100);
		setDuration(newDuration);
		saveSettings(speed, newDuration);
	};

	const handleDurationChange = (e: Event) => {
		const value = parseInt((e.target as HTMLInputElement).value, 10);
		if (!Number.isNaN(value) && value >= 100 && value <= 1000) {
			setDuration(value);
			saveSettings(speed, value);
		}
	};

	return (
		<div class="w-80 p-6 bg-background flex flex-col gap-3 items-stretch">
			<div class="flex flex-col gap-6">
				{/* Header */}
				<div class="flex flex-col gap-1">
					<h1 class="text-lg font-semibold tracking-tight">
						Fast Forward Settings
					</h1>
					<p class="text-sm text-muted-foreground">
						Configure playback controls for video content
					</p>
				</div>

				<div class="flex flex-col gap-4">
					{/* Speed Control */}
					<label class="flex flex-col gap-3">
						<div class="flex flex-col gap-1.5">
							<p class="text-sm font-medium leading-none">Playback Speed</p>
							<p class="text-xs text-muted-foreground">
								Adjust the fast-forward speed multiplier
							</p>
						</div>

						<div class="flex items-center gap-2">
							<button
								type="button"
								onClick={decrementSpeed}
								disabled={speed <= 0.1}
								class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10"
							>
								<span class="text-lg">−</span>
							</button>

							{isEditingSpeed ? (
								<input
									type="number"
									value={speed}
									min="0.1"
									max="3.0"
									step="0.1"
									onInput={handleSpeedChange}
									onBlur={() => setIsEditingSpeed(false)}
									class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-center font-medium"
								/>
							) : (
								<button
									type="button"
									onClick={() => setIsEditingSpeed(true)}
									class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 flex-1"
								>
									{speed.toFixed(1)}x
								</button>
							)}

							<button
								type="button"
								onClick={incrementSpeed}
								disabled={speed >= 3.0}
								class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10"
							>
								<span class="text-lg">+</span>
							</button>
						</div>
					</label>

					{/* Duration Control */}
					<label class="flex flex-col gap-3">
						<div class="flex flex-col gap-1.5">
							<p class="text-sm font-medium leading-none">
								Long Press Duration
							</p>
							<p class="text-xs text-muted-foreground">
								Time required to activate fast-forward
							</p>
						</div>

						<div class="flex items-center gap-2">
							<button
								type="button"
								onClick={decrementDuration}
								disabled={duration <= 100}
								class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10"
							>
								<span class="text-lg">−</span>
							</button>

							{isEditingDuration ? (
								<input
									type="number"
									value={duration}
									min="100"
									max="1000"
									step="50"
									onInput={handleDurationChange}
									onBlur={() => setIsEditingDuration(false)}
									class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-center font-medium"
								/>
							) : (
								<button
									type="button"
									onClick={() => setIsEditingDuration(true)}
									class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 flex-1"
								>
									{duration}ms
								</button>
							)}

							<button
								type="button"
								onClick={incrementDuration}
								disabled={duration >= 1000}
								class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10"
							>
								<span class="text-lg">+</span>
							</button>
						</div>
					</label>
				</div>
			</div>
			<a
				href="https://x.com/itzadetunji1"
				class="underline text-center"
				target="_blank"
				rel="noopener noreferrer"
			>
				By Adetunji
			</a>
		</div>
	);
};

render(<Popup />, document.getElementById("root")!);
