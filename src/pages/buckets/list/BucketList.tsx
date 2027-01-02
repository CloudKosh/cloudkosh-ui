import XNode from "@web-atoms/core/dist/core/XNode.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import { Bucket, IBucket, INamespace } from "../../../model/model.js";
import InfiniteRepeater from "../../../core/controls/repeater/InfiniteRepeater.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../core/EntityService.js";
import { Sql } from "../../../core/Sql.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import { AddIconTextButton } from "../../../core/controls/buttons/IconButton.js";
import PageNavigator from "@web-atoms/web-controls/dist/PageNavigator.js";
import AddNewBucketPage from "../edit/AddNewBucketPage.js";
import { toFileSize } from "../../../core/NumberFormats.js";
import AppCommands from "../../../commands/AppCommands.js";
import BucketService from "../../../services/bucket/BucketService.js";

export default class BucketListPage extends ContentPage<{ namespace }> {

    ns: INamespace;

    items: IBucket[] = [];

    search = "";

    @Inject
    private entityService: EntityService;

    @Inject
    private bucketService: BucketService;
    
    async init() {

        this.ns = await this.bucketService.namespaceFrom(this.parameters.namespace);

        this.headerRenderer = () => <div>
            <header>
                <span>{this.ns.name} ({this.ns.id})</span>
                <input
                    type="search"
                    placeholder="Search"
                    value={Bind.twoWaysImmediate(() => this.search)}/>
            </header>
        </div>;

        this.renderer = <div>
            <AtomRepeater
                items={this.items}
                data-layout="data-grid"
                { ... InfiniteRepeater.pagedItems((start) =>
                    (c, e, cancelToken) =>
                        this.loadItems({ start, search: this.search, cancelToken })
                    )}
                itemRenderer={(item: IBucket) => <div>
                    <a
                        data-click-event="route"
                        text={item.bucketID}
                        href={AppCommands.bucketFiles.displayRoute({ namespace: this.ns.name, bucket: item.name})}
                        />

                    <a
                        data-click-event="route"
                        text={item.name}
                        href={AppCommands.bucketFiles.displayRoute({ namespace: this.ns.name, bucket: item.name })}
                        />
                    
                    <label text={ toFileSize(item.size) }/>
                </div>}
                />
        </div>;

        this.footerRenderer = () => <div>
            <AddIconTextButton
                text="Add New Bucket"
                event-click={async () => {
                    const model = await PageNavigator.pushPageForResult(AddNewBucketPage, Bucket.create({ namespaceID: this.ns.id }));
                    this.items.insert(0, model);
                }}
                />
        </div>;
    }

    loadItems({
        start,
        search,
        cancelToken
    }) {
        const { id } = this.ns;
        let q = this.entityService.query(Bucket)
            .where({ id}, (p) => (x) => x.namespaceID === p.id);
        if(search) {
            search = search + "%";
            q = q.where({ search}, (p) => (x) => Sql.text.like(x.name, p.search) );
        }
        return q.toPage({ start, size: 25, cancelToken});
    }

}