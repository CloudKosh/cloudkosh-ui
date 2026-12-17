import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import { IImportTask } from "../../../model/model.js";
import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import BucketService from "../../../services/bucket/BucketService.js";
import AppForm from "../../../core/controls/app-form/AppForm.js";
import FormField from "@web-atoms/web-controls/dist/basic/FormField.js";

export default class ImportDetailPage extends ContentPage<IImportTask> {

    @Inject
    bucketService: BucketService;

    async init() {

        const model = this.parameters;

        const ns = await this.bucketService.namespaceFrom(model.destNamespaceID);

        this.title = `${ns.name}`;

        if(model.destBucketID) {
            const bucket = await this.bucketService.bucketFrom(ns.id, model.destBucketID);
            this.title = `${ns.name}/${bucket.name}`;
        }

        this.renderer = <div>
            <AppForm>
                <FormField label="Source Type">
                    <div text={model.sourceType}/>
                </FormField>
                <FormField label="Folder">
                    <div text={model.folder}/>
                </FormField>
                <FormField label="Status">
                    <div text={model.status}/>
                </FormField>
                <FormField label="Error">
                    <textarea
                        readOnly={true}
                        text={model.lastError}
                        cols={200}
                        rows={50}
                        />
                </FormField>
            </AppForm>
        </div>
    }

}