/**
 * @name GameActivityToggle
 * @author Satanet
 * @version 2.4.0
 * @description Adds a button to quickly switch game activity.
 */

module.exports = class GameActivityToggle {
	constructor(meta) {
		this.meta = meta;
		this.defaultSettings = {
			showButton: true,
			playSounds: true,
			enableSound: "stream_started",
			disableSound: "stream_ended",
			keybind: ""
		};
		this.settings = Object.assign({}, this.defaultSettings);
		this.cachedState = undefined;
		this.keyListener = this.handleKeyDown.bind(this);
		this.observer = null;
	}

	load() {
		const saved = BdApi.Data.load("GameActivityToggle", "settings");
		if (saved) {
			this.settings = Object.assign({}, this.defaultSettings, saved);
		}
	}

	start() {
		this.cachedState = this.getGameActivity();
		this.injectCSS();
		this.insertButton();
		this.startObserver();
		this.listenSettings();
		if (this.settings.keybind) {
			window.addEventListener("keydown", this.keyListener);
		}
	}

	stop() {
		if (this.observer) {
			this.observer.disconnect();
			this.observer = null;
		}
		if (this.domInterval) {
			clearInterval(this.domInterval);
		}
		BdApi.DOM.removeStyle("GameActivityToggle-Custom-Style");
		window.removeEventListener("keydown", this.keyListener);
		if (this.unlistenSettings) {
			this.unlistenSettings();
		}
		document.querySelectorAll(".game-activity-custom-toggle").forEach(el => el.remove());
	}

	saveSettings() {
		BdApi.Data.save("GameActivityToggle", "settings", this.settings);
	}

	// --- Settings Store & Helpers ---

	getSettingsStore() {
		try {
			const modules = BdApi.Webpack.getModules(m => m && typeof m === "object");
			for (const mod of modules) {
				for (const k in mod) {
					if (mod[k] && typeof mod[k].updateAsync === "function" && mod[k].ProtoClass?.typeName?.endsWith(".PreloadedUserSettings")) {
						return mod[k];
					}
				}
				if (mod && typeof mod.updateAsync === "function" && mod.ProtoClass?.typeName?.endsWith(".PreloadedUserSettings")) {
					return mod;
				}
			}
		} catch (e) {}
		return null;
	}

	getGameActivity() {
		try {
			const UserSettingsProtoStore = BdApi.Webpack.getStore("UserSettingsProtoStore");
			if (UserSettingsProtoStore?.settings?.status?.showCurrentGame !== undefined) {
				return !!UserSettingsProtoStore.settings.status.showCurrentGame.value;
			}
		} catch (e) {}

		try {
			const ActivitySettingsStore = BdApi.Webpack.getStore("ActivitySettingsStore") || BdApi.Webpack.getModule(m => m?.showCurrentGame !== undefined);
			if (ActivitySettingsStore?.showCurrentGame !== undefined) {
				return !!ActivitySettingsStore.showCurrentGame;
			}
		} catch (e) {}

		return this.cachedState !== undefined ? this.cachedState : true;
	}

	setGameActivity(enabled) {
		this.cachedState = enabled;

		const store = this.getSettingsStore();
		if (store) {
			try {
				store.updateAsync("status", settings => {
					if (!settings.showCurrentGame) settings.showCurrentGame = {};
					settings.showCurrentGame.value = enabled;
				}, 0);
			} catch (e) {}
		}

		try {
			const Dispatcher = BdApi.Webpack.getModule(BdApi.Webpack.Filters.byKeys("dispatch", "subscribe"));
			if (Dispatcher) {
				Dispatcher.dispatch({
					type: "USER_SETTINGS_PROTO_UPDATE",
					settings: {
						type: 1,
						value: {
							status: {
								showCurrentGame: { value: enabled }
							}
						}
					}
				});
			}
		} catch (e) {}
	}

	toggle() {
		const isCurrentlyEnabled = this.cachedState !== undefined ? this.cachedState : this.getGameActivity();
		const newState = !isCurrentlyEnabled;
		this.cachedState = newState;
		this.setGameActivity(newState);

		if (this.settings.playSounds) {
			this.playSound(newState);
		}

		this.updateButtonUI(newState);
	}

	playSound(enabled) {
		const soundName = enabled ? this.settings.enableSound : this.settings.disableSound;
		try {
			const SoundModule = BdApi.Webpack.getModule(m => m?.playSound && typeof m.playSound === "function")
				|| BdApi.Webpack.getModule(BdApi.Webpack.Filters.byKeys("playSound"))
				|| BdApi.Webpack.getModule(m => m?.default?.playSound && typeof m.default.playSound === "function");

			if (SoundModule?.playSound) {
				SoundModule.playSound(soundName, 0.4);
				return;
			} else if (SoundModule?.default?.playSound) {
				SoundModule.default.playSound(soundName, 0.4);
				return;
			}
		} catch (e) {}

		try {
			const ctx = new (window.AudioContext || window.webkitAudioContext)();
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.connect(gain);
			gain.connect(ctx.destination);
			if (enabled) {
				osc.frequency.setValueAtTime(440, ctx.currentTime);
				osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
			} else {
				osc.frequency.setValueAtTime(700, ctx.currentTime);
				osc.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + 0.1);
			}
			gain.gain.setValueAtTime(0.12, ctx.currentTime);
			gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
			osc.start();
			osc.stop(ctx.currentTime + 0.12);
		} catch (e) {}
	}

	handleKeyDown(event) {
		if (!this.settings.keybind) return;
		if (event.target && ["input", "textarea"].includes(event.target.tagName.toLowerCase())) return;
		if (event.target && event.target.isContentEditable) return;

		const pressed = [];
		if (event.ctrlKey) pressed.push("ctrl");
		if (event.altKey) pressed.push("alt");
		if (event.shiftKey) pressed.push("shift");
		if (event.metaKey) pressed.push("meta");
		if (event.key && !["Control", "Alt", "Shift", "Meta"].includes(event.key)) {
			pressed.push(event.key.toLowerCase());
		}

		const keyCombo = pressed.join("+");
		if (keyCombo === this.settings.keybind.toLowerCase()) {
			event.preventDefault();
			event.stopPropagation();
			this.toggle();
		}
	}

	listenSettings() {
		try {
			const Dispatcher = BdApi.Webpack.getModule(BdApi.Webpack.Filters.byKeys("dispatch", "subscribe"));
			if (Dispatcher) {
				const handler = (e) => {
					if (e && e.type === "USER_SETTINGS_PROTO_UPDATE") {
						const storeVal = this.getGameActivity();
						if (this.cachedState !== storeVal) {
							this.cachedState = storeVal;
							this.updateButtonUI(storeVal);
						}
					}
				};
				Dispatcher.subscribe("USER_SETTINGS_PROTO_UPDATE", handler);
				this.unlistenSettings = () => Dispatcher.unsubscribe("USER_SETTINGS_PROTO_UPDATE", handler);
			}
		} catch (e) {}
	}

	// --- CSS Styling ---

	injectCSS() {
		BdApi.DOM.addStyle("GameActivityToggle-Custom-Style", `
			.game-activity-custom-toggle {
				display: flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;
				position: relative;
				transition: background-color 0.15s ease, color 0.15s ease;
			}
			.game-activity-custom-toggle svg {
				transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.18s ease;
			}
			.game-activity-custom-toggle:active svg {
				transform: scale(0.85);
			}
			.game-activity-slash {
				stroke-dasharray: 26;
				stroke-dashoffset: 0;
				transition: stroke-dashoffset 0.22s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.15s ease;
			}
			.game-activity-custom-toggle[data-disabled="false"] .game-activity-slash {
				stroke-dashoffset: 26;
				opacity: 0;
			}
			.game-activity-custom-toggle[data-disabled="true"] .game-activity-slash {
				stroke-dashoffset: 0;
				opacity: 1;
			}
			.game-activity-custom-toggle[data-disabled="true"] .iconForeground__37e49,
			.game-activity-custom-toggle[data-disabled="true"] svg {
				color: var(--status-danger, #f23f43) !important;
				--__lottieIconColor: var(--status-danger, #f23f43) !important;
			}
			.game-activity-custom-toggle[data-disabled="true"]:hover {
				background-color: rgba(242, 63, 67, 0.12) !important;
			}
			.game-activity-settings-wrapper {
				padding: 16px;
				color: var(--text-normal);
				display: flex;
				flex-direction: column;
				gap: 16px;
			}
			.gat-row {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 12px 0;
				border-bottom: 1px solid var(--background-modifier-accent);
			}
			.gat-label {
				font-size: 15px;
				font-weight: 600;
				color: var(--header-primary);
			}
			.gat-sub {
				font-size: 13px;
				color: var(--header-secondary);
				margin-top: 3px;
			}
			.gat-key-btn {
				background: var(--input-background, rgba(0,0,0,0.2));
				border: 1px solid var(--input-border, rgba(255,255,255,0.1));
				border-radius: 4px;
				color: var(--text-normal);
				padding: 6px 14px;
				font-size: 14px;
				cursor: pointer;
			}
		`);
	}

	// --- SVG Gamepad Icon with Smooth Animated Slash ---

	getGamepadSVG(enabled) {
		return `
			<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
				<path fill-rule="evenodd" clip-rule="evenodd" d="M3.77 4.15C4.94 3.4 6.34 3 7.82 3h8.36c1.48 0 2.88.4 4.05 1.15.52.33.86.86.99 1.46l1.74 8.08c.37 1.7-.54 3.4-2.14 4.01-1.32.5-2.76.13-3.69-.92l-2.07-2.34c-.38-.43-.92-.68-1.49-.68H10.43c-.57 0-1.11.25-1.49.68l-2.07 2.34c-.93 1.05-2.37 1.42-3.69.92-1.6-.61-2.51-2.31-2.14-4.01l1.74-8.08c.13-.6.47-1.13.99-1.46zM8 7a1 1 0 0 0-1 1v1H6a1 1 0 0 0 0 2h1v1a1 1 0 1 0 2 0v-1h1a1 1 0 1 0 0-2H9V8a1 1 0 0 0-1-1zm8 2a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm1 3a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-3-1a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm3 3a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"/>
				<line class="game-activity-slash" x1="3" y1="21" x2="21" y2="3" stroke="var(--status-danger, #f23f43)" stroke-width="2.5" stroke-linecap="round"/>
			</svg>
		`;
	}

	// --- DOM Button Injection with Native Discord Tooltip ---

	insertButton() {
		if (!this.settings.showButton) return;

		const buttonsContainer = document.querySelector('div[class*="buttons__37e49"], div[class*="buttons__"]');
		if (!buttonsContainer) return;

		if (buttonsContainer.querySelector(".game-activity-custom-toggle")) {
			return;
		}

		const isEnabled = this.cachedState !== undefined ? this.cachedState : this.getGameActivity();
		const tooltipText = isEnabled ? "Отключить игровую активность" : "Включить игровую активность";

		const btn = document.createElement("button");
		btn.setAttribute("data-migration-pending", "true");
		btn.setAttribute("role", "switch");
		btn.setAttribute("aria-checked", isEnabled ? "true" : "false");
		btn.setAttribute("aria-label", tooltipText);
		btn.setAttribute("type", "button");
		btn.className = "button__67645 enabled__67645 plated__67645 button__201d5 lookBlank__201d5 colorBrand__201d5 grow__201d5 game-activity-custom-toggle";
		btn.setAttribute("data-disabled", isEnabled ? "false" : "true");

		btn.innerHTML = `
			<div class="contents__201d5">
				<div class="lottieIcon__5eb9b lottieIconColors__5eb9b iconForeground__37e49" style="--__lottieIconColor: ${isEnabled ? 'currentColor' : 'var(--status-danger, #f23f43)'}; display: flex; width: 20px; height: 20px;">
					${this.getGamepadSVG(isEnabled)}
				</div>
			</div>
		`;

		btn.addEventListener("mouseenter", () => {
			const label = (this.cachedState !== undefined ? this.cachedState : this.getGameActivity())
				? "Отключить игровую активность"
				: "Включить игровую активность";

			btn.setAttribute("aria-label", label);
		});

		btn.onclick = (e) => {
			e.preventDefault();
			e.stopPropagation();
			this.toggle();
		};

		if (buttonsContainer.firstElementChild) {
			buttonsContainer.insertBefore(btn, buttonsContainer.firstElementChild);
		} else {
			buttonsContainer.appendChild(btn);
		}
	}

	updateButtonUI(enabled) {
		const btns = document.querySelectorAll(".game-activity-custom-toggle");
		const tooltipText = enabled ? "Отключить игровую активность" : "Включить игровую активность";

		btns.forEach(btn => {
			btn.setAttribute("aria-checked", enabled ? "true" : "false");
			btn.setAttribute("aria-label", tooltipText);
			btn.setAttribute("data-disabled", enabled ? "false" : "true");

			const iconContainer = btn.querySelector(".iconForeground__37e49");
			if (iconContainer) {
				iconContainer.style.setProperty("--__lottieIconColor", enabled ? "currentColor" : "var(--status-danger, #f23f43)");
			}
		});
	}

	startObserver() {
		this.observer = new MutationObserver(() => {
			const buttonsContainer = document.querySelector('div[class*="buttons__37e49"], div[class*="buttons__"]');
			if (buttonsContainer && !buttonsContainer.querySelector(".game-activity-custom-toggle")) {
				this.insertButton();
			}
		});

		const userArea = document.querySelector('section[class*="panels_"]') || document.body;
		this.observer.observe(userArea, { childList: true, subtree: true });

		this.domInterval = setInterval(() => {
			const buttonsContainer = document.querySelector('div[class*="buttons__37e49"], div[class*="buttons__"]');
			if (buttonsContainer && !buttonsContainer.querySelector(".game-activity-custom-toggle")) {
				this.insertButton();
			}
		}, 1000);
	}

	// --- BetterDiscord Settings Panel ---

	getSettingsPanel() {
		const React = BdApi.React;
		const _this = this;

		const SettingsComponent = () => {
			const [showBtn, setShowBtn] = React.useState(_this.settings.showButton);
			const [playSounds, setPlaySounds] = React.useState(_this.settings.playSounds);
			const [keybind, setKeybind] = React.useState(_this.settings.keybind);
			const [recording, setRecording] = React.useState(false);

			const handleRecord = (e) => {
				e.preventDefault();
				if (e.key === "Escape") {
					setRecording(false);
					return;
				}
				const pressed = [];
				if (e.ctrlKey) pressed.push("ctrl");
				if (e.altKey) pressed.push("alt");
				if (e.shiftKey) pressed.push("shift");
				if (e.metaKey) pressed.push("meta");
				if (e.key && !["Control", "Alt", "Shift", "Meta"].includes(e.key)) {
					pressed.push(e.key.toLowerCase());
				}
				const combo = pressed.join("+");
				setKeybind(combo);
				_this.settings.keybind = combo;
				_this.saveSettings();
				window.removeEventListener("keydown", _this.keyListener);
				if (combo) {
					window.addEventListener("keydown", _this.keyListener);
				}
				setRecording(false);
			};

			return React.createElement("div", { className: "game-activity-settings-wrapper" },
				React.createElement("div", { className: "gat-row" },
					React.createElement("div", null,
						React.createElement("div", { className: "gat-label" }, "Отображать кнопку на панели"),
						React.createElement("div", { className: "gat-sub" }, "Показывать кнопку переключения статуса активности слева от микрофона")
					),
					React.createElement("input", {
						type: "checkbox",
						checked: showBtn,
						style: { width: "20px", height: "20px", cursor: "pointer" },
						onChange: (e) => {
							setShowBtn(e.target.checked);
							_this.settings.showButton = e.target.checked;
							_this.saveSettings();
							if (!e.target.checked) {
								document.querySelectorAll(".game-activity-custom-toggle").forEach(el => el.remove());
							} else {
								_this.insertButton();
							}
						}
					})
				),

				React.createElement("div", { className: "gat-row" },
					React.createElement("div", null,
						React.createElement("div", { className: "gat-label" }, "Звуки при переключении"),
						React.createElement("div", { className: "gat-sub" }, "Воспроизводить системный звук Discord при включении и выключении")
					),
					React.createElement("input", {
						type: "checkbox",
						checked: playSounds,
						style: { width: "20px", height: "20px", cursor: "pointer" },
						onChange: (e) => {
							setPlaySounds(e.target.checked);
							_this.settings.playSounds = e.target.checked;
							_this.saveSettings();
						}
					})
				),

				React.createElement("div", { className: "gat-row" },
					React.createElement("div", null,
						React.createElement("div", { className: "gat-label" }, "Горячая клавиша"),
						React.createElement("div", { className: "gat-sub" }, "Быстрое переключение активности по нажатию клавиш")
					),
					React.createElement("div", { style: { display: "flex", gap: "8px", alignItems: "center" } },
						React.createElement("button", {
							className: "gat-key-btn",
							style: {
								background: recording ? "var(--brand-experiment, #5865F2)" : "var(--background-secondary)",
								color: recording ? "#fff" : "var(--text-normal)"
							},
							onClick: () => setRecording(true),
							onKeyDown: recording ? handleRecord : undefined
						}, recording ? "Нажмите комбинацию..." : (keybind ? keybind.toUpperCase() : "Назначить")),
						keybind ? React.createElement("button", {
							className: "gat-key-btn",
							onClick: () => {
								setKeybind("");
								_this.settings.keybind = "";
								_this.saveSettings();
								window.removeEventListener("keydown", _this.keyListener);
							}
						}, "Сбросить") : null
					)
				),

				React.createElement("div", { style: { marginTop: "12px", display: "flex", gap: "10px" } },
					React.createElement("button", {
						style: {
							padding: "10px 20px",
							borderRadius: "4px",
							background: "var(--brand-experiment, #5865F2)",
							color: "#fff",
							border: "none",
							cursor: "pointer",
							fontWeight: "600",
							fontSize: "14px"
						},
						onClick: () => _this.toggle()
					}, "Переключить статус прямо сейчас")
				)
			);
		};

		return BdApi.React.createElement(SettingsComponent);
	}
};
