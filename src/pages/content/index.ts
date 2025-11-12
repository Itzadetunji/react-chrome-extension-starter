console.log("Fast Forward extension loaded");

let longPressTimer: number | null = null;
let isFastForwarding = false;
let LONG_PRESS_DURATION = 500;
let FAST_FORWARD_SPEED = 2.0;

// Store listener references for cleanup
interface VideoListeners {
	mousedown: (e: MouseEvent) => void;
	mouseup: () => void;
	container: HTMLElement;
}

const videoListenersMap = new WeakMap<HTMLVideoElement, VideoListeners>();

const handleLongPressStart = (
	video: HTMLVideoElement,
	event: MouseEvent | TouchEvent,
) => {
	event.preventDefault();
	console.log("Started long press");
	longPressTimer = window.setTimeout(() => {
		if (!video.paused) {
			isFastForwarding = true;
			video.playbackRate = FAST_FORWARD_SPEED;
			console.log("Fast forwarding at", `${FAST_FORWARD_SPEED}x speed`);
		}
	}, LONG_PRESS_DURATION);
};

const handleLongPressEnd = (video: HTMLVideoElement) => {
	console.log("Ended long press");
	if (longPressTimer) {
		clearTimeout(longPressTimer);
		longPressTimer = null;
	}

	if (isFastForwarding) {
		video.playbackRate = 1.0;
		const blockClick = (e: Event) => {
			e.preventDefault();
			e.stopPropagation();
			console.log("Blocked Instagram's click event");
		};

		video.addEventListener("click", blockClick, { capture: true, once: true });
		document.addEventListener("click", blockClick, {
			capture: true,
			once: true,
		});

		video.play();
		isFastForwarding = false;
		console.log("Restored normal speed");
	}
};

const removeListenersFromVideo = (video: HTMLVideoElement) => {
	const listeners = videoListenersMap.get(video);
	if (!listeners) return;

	console.log("Removing listeners from video");
	listeners.container.removeEventListener("mousedown", listeners.mousedown, {
		capture: true,
	} as EventListenerOptions);
	listeners.container.removeEventListener("mouseup", listeners.mouseup, {
		capture: true,
	} as EventListenerOptions);

	videoListenersMap.delete(video);
	delete video.dataset.fastForwardEnabled;
};

const attachListenersToVideo = (video: HTMLVideoElement) => {
	if (video.dataset.fastForwardEnabled) return;
	video.dataset.fastForwardEnabled = "true";

	const container = video.parentElement;
	if (!container) return;

	console.log("Attaching to parent container:", container);

	// Store listener functions so they can be removed later
	const mousedownHandler = (e: MouseEvent) => {
		console.log("Parent mousedown");
		handleLongPressStart(video, e);
	};

	const mouseupHandler = () => {
		console.log("Parent mouseup");
		handleLongPressEnd(video);
	};

	container.addEventListener("mousedown", mousedownHandler, { capture: true });
	container.addEventListener("mouseup", mouseupHandler, { capture: true });

	// Store references for cleanup
	videoListenersMap.set(video, {
		mousedown: mousedownHandler,
		mouseup: mouseupHandler,
		container: container,
	});

	console.log("Listeners attached to parent container");
};

// Create IntersectionObserver to detect when videos leave viewport
const intersectionObserver = new IntersectionObserver(
	(entries) => {
		entries.forEach((entry) => {
			if (!entry.isIntersecting) {
				// Video has left the viewport
				console.log("Video left viewport, removing listeners");
				removeListenersFromVideo(entry.target as HTMLVideoElement);
			} else {
				// Video entered viewport, attach listeners if needed
				console.log("Video entered viewport");
				attachListenersToVideo(entry.target as HTMLVideoElement);
			}
		});
	},
	{
		threshold: 0, // Trigger when any part leaves/enters
		rootMargin: "0px", // No margin
	},
);

const initializeVideo = (video: HTMLVideoElement) => {
	attachListenersToVideo(video);
	intersectionObserver.observe(video);
};

// Find and attach to existing videos
const initializeVideos = () => {
	// chrome.storage.sync.get(
	// 	["FAST_FORWARD_SPEED", "LONG_PRESS_DURATION"],
	// 	(result) => {
	// 		if (result.FAST_FORWARD_SPEED !== undefined) {
	// 			FAST_FORWARD_SPEED = result.speed;
	// 		} else FAST_FORWARD_SPEED = 2;
	// 		if (result.LONG_PRESS_DURATION !== undefined) {
	// 			LONG_PRESS_DURATION = result.duration;
	// 		} else LONG_PRESS_DURATION = 500;

	// 		chrome.storage.sync.set({ FAST_FORWARD_SPEED, LONG_PRESS_DURATION });
	// 	},
	// );

	const videos = document.querySelectorAll("video");
	videos.forEach((video) => {
		initializeVideo(video as HTMLVideoElement);
	});
};

// Watch for new videos (Instagram loads content dynamically)
const mutationObserver = new MutationObserver((mutations) => {
	mutations.forEach((mutation) => {
		mutation.addedNodes.forEach((node) => {
			if (node instanceof HTMLVideoElement) {
				initializeVideo(node);
			} else if (node instanceof HTMLElement) {
				const videos = node.querySelectorAll("video");
				videos.forEach((video) => {
					initializeVideo(video as HTMLVideoElement);
				});
			}
		});

		// Handle removed videos
		mutation.removedNodes.forEach((node) => {
			if (node instanceof HTMLVideoElement) {
				removeListenersFromVideo(node);
				intersectionObserver.unobserve(node);
			} else if (node instanceof HTMLElement) {
				const videos = node.querySelectorAll("video");
				videos.forEach((video) => {
					removeListenersFromVideo(video as HTMLVideoElement);
					intersectionObserver.unobserve(video as HTMLVideoElement);
				});
			}
		});
	});
});

// Start observing
mutationObserver.observe(document.body, {
	childList: true,
	subtree: true,
});

// Initialize on load
if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", initializeVideos);
} else {
	initializeVideos();
}
