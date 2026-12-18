import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import { INamespace, INamespaceStorage, INamespaceUser, Namespace, NamespaceStorageTypeArray } from "../../../model/model.js";
import XNode from "@web-atoms/core/dist/core/XNode.js";
import FormField from "@web-atoms/web-controls/dist/basic/FormField.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import { EditIconButton, SaveIconTextButton } from "../../../core/controls/buttons/IconButton.js";
import Action from "@web-atoms/core/dist/view-model/Action.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../core/EntityService.js";
import CollectionEditorEx from "../../../core/controls/collection-editor/CollectionEditorEx.js";
import Form from "@web-atoms/web-controls/dist/basic/Form.js";
import AppForm from "../../../core/controls/app-form/AppForm.js";
import Select from "@web-atoms/web-controls/dist/basic/Select.js";

import "./NamespaceEditorPage.local.css";
import PageNavigator from "@web-atoms/web-controls/dist/PageNavigator.js";
import StorageEditorPage from "../storage/StorageEditorPage.js";
import { toFileSize, toKMBString } from "../../../core/NumberFormats.js";

export default class NamespaceEditorPage extends ContentPage<INamespace> {

    model: INamespace;

    @Inject private entityService: EntityService;

    async init() {

        this.element.className = "namespace-editor-page";

        this.model = this.parameters?.id ? { ... this.parameters } : Namespace.create({});

        this.renderer = <div>
            <Form>
                <FormField
                    label="Name"
                    required={true}
                    error={Bind.oneWay(() => /[a-zA-Z0-9\-]{3,200}/i.test(this.model.name) ) ? "" : "Invalid name"}>
                    <input
                        autofocus={true}
                        placeholder="product-name"
                        value={Bind.twoWaysImmediate(() => this.model.name)}/>
                </FormField>
                <div>(Alpha numeric and with dash only)</div>
                <FormField label="Description">
                    <input value={Bind.twoWaysImmediate(() => this.model.description)}/>
                </FormField>
                
                <CollectionEditorEx
                    label="Users"
                    model={this.model}
                    field={(x) => x.namespaceUsers}
                    itemRenderer={(x: INamespaceUser) => <div>
                        <label text={x.user.displayName}/>
                        <label text={x.user.emailAddress}/>
                    </div>}
                    />

                <CollectionEditorEx
                    label="Storages"
                    model={this.model}
                    field={(x) => x.storages}
                    itemRenderer={(x: INamespaceStorage) => <div>
                        <label text={x.name}/>
                        <label text={x.type}/>
                        <label text={x.bucket}/>
                        <label text={toKMBString(x.blocks)}/>
                        <label text={toFileSize(x.size)}/>
                        <label text={x.endpoint || x.region}/>
                        <label text={x.accessKeyID}/>
                        <menu>
                            <EditIconButton
                                data-click-event="edit-storage"
                                />
                        </menu>
                    </div>}
                    inlineAddRenderer={(item) => <AppForm data-type={Bind.source(item, (x) => x.source.type)}>
                        <FormField label="Type">
                            <Select
                                items={NamespaceStorageTypeArray}
                                value={Bind.sourceTwoWays(item, (x) => x.source.type)}
                                />
                        </FormField>
                        <FormField label="Name">
                            <input value={Bind.sourceTwoWays(item, (x) => x.source.name)}/>
                        </FormField>
                        <FormField label="Folder Prefix">
                            <input value={Bind.sourceTwoWays(item, (x) => x.source.folder)}/>
                        </FormField>
                        <FormField class="s3" label="Bucket">
                            <input value={Bind.sourceTwoWays(item, (x) => x.source.bucket)}/>
                        </FormField>
                        <FormField class="s3" label="Region">
                            <input placeholder="us-east-1" value={Bind.sourceTwoWays(item, (x) => x.source.region)}/>
                        </FormField>
                        <FormField class="s3" label="Endpoint">
                            <input placeholder="for non aws storage only" value={Bind.sourceTwoWays(item, (x) => x.source.endpoint)}/>
                        </FormField>
                        <FormField class="s3" label="Access Key ID">
                            <input value={Bind.sourceTwoWays(item, (x) => x.source.accessKeyID)}/>
                        </FormField>
                        <FormField class="s3" label="Secret Access Key">
                            <input value={Bind.sourceTwoWays(item, (x) => x.source.secretAccessKey)}/>
                        </FormField>

                        <FormField class="scp" label="Host">
                            <input placeholder="host/ip" value={Bind.sourceTwoWays(item, (x) => x.source.host)}/>
                        </FormField>
                        <FormField class="scp" label="Port">
                            <input placeholder="22" value={Bind.sourceTwoWays(item, (x) => x.source.port)}/>
                        </FormField>
                        <FormField class="scp" label="Username">
                            <input value={Bind.sourceTwoWays(item, (x) => x.source.username)}/>
                        </FormField>
                        <FormField class="scp" label="Password">
                            <input type="password" value={Bind.sourceTwoWays(item, (x) => x.source.password)}/>
                        </FormField>
                    </AppForm>}
                    />

                <FormField label="">
                    <SaveIconTextButton data-submit-event="save-model"/>
                </FormField>
            </Form>
        </div>;
    }

    @Action({ onEvent: "save-model", close: true })
    async saveModel() {
        await this.entityService.save(this.model, (c) => c.include((x) => x.storages));
        return this.model;
    }

    @Action({ onEvent: "edit-storage"})
    async editStorage(model) {
        const settings = await PageNavigator.pushPageForResult(StorageEditorPage, model);
        for(const [key, value] of Object.entries(settings)) {
            model[key] = value;
        }
    }
}