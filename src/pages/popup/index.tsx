import { render } from "preact";
import { useState, useEffect } from "preact/hooks";

interface Settings {
	speed: number;
	duration: number;
}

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
		chrome.storage.sync.set({ speed: newSpeed, duration: newDuration });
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
		if (!isNaN(value) && value >= 0.1 && value <= 3.0) {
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
		const value = parseInt((e.target as HTMLInputElement).value);
		if (!isNaN(value) && value >= 100 && value <= 1000) {
			setDuration(value);
			saveSettings(speed, value);
		}
	};

	return (
		<div class="w-80 p-6 bg-gray-50">
			<h1 class="text-xl font-bold text-gray-800 mb-6">
				Fast Forward Settings
			</h1>

			{/* Speed Control */}
			<form class="mb-6">
				<label>
					<p class="block text-sm font-medium text-gray-700 mb-2">
						Playback Speed
					</p>

					<div class="flex items-center gap-3">
						<button
							type="button"
							onClick={decrementSpeed}
							disabled={speed <= 0.1}
							class="w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xl transition-colors"
						>
							−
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
								autoFocus
								class="flex-1 h-10 px-3 text-center border-2 border-blue-500 rounded-lg font-semibold text-lg focus:outline-none"
							/>
						) : (
							<button
								type="button"
								onClick={() => setIsEditingSpeed(true)}
								class="flex-1 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg font-semibold text-lg cursor-pointer hover:border-blue-400 transition-colors"
							>
								{speed.toFixed(1)}x
							</button>
						)}

						<button
							type="button"
							onClick={incrementSpeed}
							disabled={speed >= 3.0}
							class="w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xl transition-colors"
						>
							+
						</button>
					</div>
				</label>
				<p class="text-xs text-gray-500 mt-1">Range: 0.1x - 3.0x</p>
			</form>

			{/* Duration Control */}
			<form class="mb-2">
				<label>
					<p class="block text-sm font-medium text-gray-700 mb-2">
						Long Press Duration
					</p>
					<div class="flex items-center gap-3">
						<button
							type="button"
							onClick={decrementDuration}
							disabled={duration <= 100}
							class="w-10 h-10 flex items-center justify-center bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xl transition-colors"
						>
							-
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
								// autoFocus
								class="flex-1 h-10 px-3 text-center border-2 border-green-500 rounded-lg font-semibold text-lg focus:outline-none"
							/>
						) : (
							<button
								type="button"
								onClick={() => setIsEditingDuration(true)}
								class="flex-1 h-10 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg font-semibold text-lg cursor-pointer hover:border-green-400 transition-colors"
							>
								{duration}ms
							</button>
						)}

						<button
							type="button"
							onClick={incrementDuration}
							disabled={duration >= 1000}
							class="w-10 h-10 flex items-center justify-center bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-bold text-xl transition-colors"
						>
							+
						</button>
					</div>{" "}
				</label>
				<p class="text-xs text-gray-500 mt-1">Range: 100ms - 1000ms</p>
			</form>
		</div>
	);
};

render(<Popup />, document.getElementById("root")!);
