import { PopupWindowPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import { IServerCommand, ServerCommand } from "../../../../model/model.js";
import XNode from "@web-atoms/core/dist/core/XNode.js";
import { PlayIconTextButton } from "../../../../core/controls/buttons/IconButton.js";
import Action from "@web-atoms/core/dist/view-model/Action.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../../core/EntityService.js";
import sleep from "../../../../core/sleep.js";

export default class AddCommandPage extends PopupWindowPage<Partial<IServerCommand>> {

    model: IServerCommand;

    @Inject
    private entityService: EntityService;

    async init() {
        this.model = ServerCommand.create(this.parameters);

        this.title = "Apply command " + this.model.type

        this.renderer = <div>
            <div>
                
            </div>
        </div>;

        this.footerRenderer = () => <div>
            <PlayIconTextButton
                data-click-event="run-command"
                text="Run Command"
                />
        </div>;
    }

    @Action({ onEvent: "run-command" })
    async runCommand() {
        this.model = await this.entityService.save(this.model);

        const { commandID } = this.model;

        const title = this.model.containerID
            ? `${this.model.serverID}/${this.model.containerID}`
            : this.model.serverID;

        for(;;) {
            this.renderer = <div>
                <div>Command {this.model.commandID} for {this.model.type}
                    is running on {title}</div>
            </div>;

            await sleep(5000);
            this.model = await this.entityService
                .query(ServerCommand)
                .where({ commandID }, (p) => (x) => x.commandID === p.commandID)
                .firstOrDefault();

            switch(this.model.status) {
                case "failed":
                    this.renderer = <div>
                        <div styler-color="red">Command {commandID} failed on {title}</div>
                        <pre>{this.model.output}</pre>
                    </div>
                    break;
                case "completed":
                    this.renderer = <div>
                        <div>Command {commandID} completed on {title}</div>
                        <pre>{this.model.output}</pre>
                    </div>
                    break;
                default:
                    continue;
            }
        }
    }

}