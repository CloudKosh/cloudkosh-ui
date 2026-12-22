import XNode from "@web-atoms/core/dist/core/XNode.js";
import { ContentPage } from "@web-atoms/web-controls/dist/mobile-app/MobileApp.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import { BucketFile, IBucket, IBucketFile, INamespace } from "../../../model/model.js";
import InfiniteRepeater from "../../../core/controls/repeater/InfiniteRepeater.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../core/EntityService.js";
import { Sql } from "../../../core/Sql.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import BucketService from "../../../services/bucket/BucketService.js";
import { toFileSize } from "../../../core/NumberFormats.js";

export default class ObjectListPage extends ContentPage<{ namespace, bucket }> {

    bucket: IBucket;

    namespace: INamespace;

    items: IBucketFile[] = [];

    search = "";

    @Inject
    private entityService: EntityService;

    @Inject
    private bucketService: BucketService;
    
    async init() {

        this.bucket = await this.bucketService.bucketFrom(this.parameters.namespace, this.parameters.bucket);

        this.title = this.parameters.namespace + "/" + this.parameters.bucket;

        this.headerRenderer = () => <div>
            <div>
                <span>{this.bucket.namespace.name}/{this.bucket.name} ({this.bucket.bucketID})</span>
            </div>
            <div>
                <input
                    type="search"
                    placeholder="Search"
                    value={Bind.twoWaysImmediate(() => this.search)}/>
            </div>
        </div>;

        this.renderer = <div>
            <AtomRepeater
                items={this.items}
                data-layout="data-grid"
                { ... InfiniteRepeater.pagedItems((start) =>
                    (c, e, cancelToken) =>
                        this.loadItems({ start, search: this.search, cancelToken })
                    )}
                itemRenderer={(item: IBucketFile) => <div>
                    <label text={item.bucketFileID}/>
                    <label text={item.path}/>
                    <label text={ toFileSize(item.size) } />
                </div>}
                />
        </div>;
    }

    loadItems({
        start,
        search,
        cancelToken
    }) {

        const { bucketID } = this.bucket;

        let q = this.entityService.query(BucketFile)
            .where({ bucketID }, (p) => (x) => x.bucketID === p.bucketID);


        if(search) {
            search = search + "%";
            q = q.where({ search}, (p) => (x) => Sql.text.like(x.path, p.search) );
        }
        return q.toPage({ start, size: 25, cancelToken});
    }

}