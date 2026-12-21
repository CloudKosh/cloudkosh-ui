import XNode from "@web-atoms/core/dist/core/XNode.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import EntityService from "../../../../core/EntityService.js";

export default class ContainerLogsPage extends ContentPage<{ serverHost, container }> {

    pre: HTMLPreElement;

    @Inject
    private entityService: EntityService;

    private lastID = 0;

    async init() {


        this.renderer = <div>
            <pre></pre>
        </div>

        this.pre = this.element.querySelector("pre");

        await this.loadItems();

    }

    async loadItems() {
        
    }
}