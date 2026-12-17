import Bind from "@web-atoms/core/dist/core/Bind.js";
import XNode from "@web-atoms/core/dist/core/XNode.js";
import Form from "@web-atoms/web-controls/dist/basic/Form.js";
import { PopupWindowPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import { INamespaceStorage, NamespaceStorage, NamespaceStorageTypeArray } from "../../../model/model.js";
import FormField from "@web-atoms/web-controls/dist/basic/FormField.js";
import Select from "@web-atoms/web-controls/dist/basic/Select.js";
import { SaveIconTextButton } from "../../../core/controls/buttons/IconButton.js";
import Action from "@web-atoms/core/dist/view-model/Action.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../core/EntityService.js";
import DateTime from "@web-atoms/date-time/dist/DateTime.js";

export default class StorageEditorPage extends PopupWindowPage {

    model: INamespaceStorage;

    @Inject
    private entityService: EntityService;

    async init() {

        this.model = NamespaceStorage.create({ ... this.parameters });

        this.renderer = <div>
            <Form data-type={Bind.oneWay(() => this.model.type)}>
                <FormField label="Source">
                    <Select
                        items={NamespaceStorageTypeArray}
                        value={Bind.twoWaysImmediate(() => this.model.type)}
                        />
                </FormField>
                <FormField
                    label="Folder">
                    <input
                        value={Bind.twoWaysImmediate(() => this.model.folder)}
                        />
                </FormField>
                <FormField
                    class="s3"
                    label="Region">
                    <input
                        value={Bind.twoWaysImmediate(() => this.model.region)}
                        />
                </FormField>
                <FormField
                    class="s3"
                    label="Endpoint">
                    <input
                        value={Bind.twoWaysImmediate(() => this.model.endpoint)}
                        />
                </FormField>
                <FormField
                    class="s3"
                    label="Access Key ID">
                    <input
                        value={Bind.twoWaysImmediate(() => this.model.accessKeyID)}
                        />
                </FormField>
                <FormField
                    class="s3"
                    label="Secret Access Key">
                    <input
                        value={Bind.twoWaysImmediate(() => this.model.secretAccessKey)}
                        />
                </FormField>
                <FormField
                    class="s3"
                    label="Bucket">
                    <input
                        value={Bind.twoWaysImmediate(() => this.model.bucket)}
                        />
                </FormField>
                <FormField class="scp" label="Host">
                    <input placeholder="host/ip" value={Bind.twoWaysImmediate(() => this.model.host)}/>
                </FormField>
                <FormField class="scp" label="Port">
                    <input placeholder="22" value={Bind.twoWaysImmediate(() => this.model.port)}/>
                </FormField>
                <FormField class="scp" label="Username">
                    <input value={Bind.twoWaysImmediate(() => this.model.username)}/>
                </FormField>
                <FormField class="scp" label="Password">
                    <input type="password" value={Bind.twoWaysImmediate(() => this.model.password)}/>
                </FormField>
                <FormField class="scp" label="Password">
                    <textarea
                        value={Bind.twoWaysImmediate(() => this.model.privateKey)}
                        cols={90}
                        rows={50}
                        />
                </FormField>
                <FormField label="">
                    <SaveIconTextButton
                        data-submit-event="save-item"
                        />
                </FormField>
            </Form>
        </div>
    }


    @Action({
        success: "Storage settings saved successfully",
        onEvent: "save-item",
        close: true
    })
    async save() {
        this.model.dateUpdated = DateTime.now;
        await this.entityService.save(this.model, (c) => c);
        return this.model;
    }

}