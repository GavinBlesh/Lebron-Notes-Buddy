import {App, Editor, PluginSettingTab, SecretComponent, Setting, MarkdownView, Modal, Notice, Plugin, WorkspaceLeaf, TFile} from 'obsidian';
import {DEFAULT_SETTINGS} from "./settings";
import MyPlugin from "./main";

export interface MyPluginSettings {
	mySetting: string;
}

export class SettingTab extends PluginSettingTab {
	plugin: MyPlugin;

	constructor(app: App, plugin: MyPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName('Password')
			.setDesc('Set a password for locked files!')
			.addComponent(el => new SecretComponent(this.app, el)
				.setValue(this.plugin.settings.mySetting)
				.onChance(value => {
					this.plugin.settings.mySetting = value;
					this.plugin.saveSettings();
				}))
	}
}


export default class LockPlugin extends Plugin {
	settings!: MyPluginSettings;

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new SampleSettingTab(this.app, this));
		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				menu.addItem((item) => {
					item
						.setTitle('Lock')
						.setIcon('lock')
						.onClick(async () => {
							new Notice(file.path);
						});
				});
			})
		);

	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<MyPluginSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	isLocked(file: any): boolean {
		const files = this.app.metadataCache.getFileCache(file);
		if (files?.frontmatter && files.frontmatter.locked == true){
			return true;
		}
		return false;
	}

	/*lockScreen(leaf: WorkspaceLeaf, file: TFile): void {
		leaf.view.containerEl.addClass('is-locked');

		const secret = app.secretStorage.get(this.settings.mySetting);
		if (secret) {
		
		}

		const modal = new PasswordModal(this.app, (result) => {
			if (result == this.settings.password) {
				this.unlockedFiles.add(file.path);
				leaf.view.containerEl.removeClass('is-locked');
				new Notice("Access Granted!");
			} else {
				new Notice("INCORRECT PASSWORD!");
				leaf.detach();
			}
		});
		modal.open();
	} */
}


class PasswordModal extends Modal {
	constructor(app: App) {
		super(app);
	}

	onOpen() {
		let {contentEl} = this;
		contentEl.setText('Woah!');
	}

	onClose() {
		const {contentEl} = this;
		contentEl.empty();
	}
}
