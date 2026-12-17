import XNode from "@web-atoms/core/dist/core/XNode.js";
import { IImportTask, ImportTask } from "../../../model/model.js";
import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import { AddIconTextButton } from "../../../core/controls/buttons/IconButton.js";
import Action from "@web-atoms/core/dist/view-model/Action.js";
import PageNavigator from "@web-atoms/web-controls/dist/PageNavigator.js";
import ImportPage from "../editor/ImportPage.js";
import InfiniteRepeater from "../../../core/controls/repeater/InfiniteRepeater.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../core/EntityService.js";
import { Sql } from "../../../core/Sql.js";
import MasterDetailPage from "@web-atoms/web-controls/dist/mobile-app/MasterDetailPage.js";
import Bind from "@web-atoms/core/dist/core/Bind.js";
import ImportDetailPage from "../detail/ImportDetailPage.js";

export default class ImportListPage extends MasterDetailPage {

    items: IImportTask[] = [];

    version = 1;

    search = "";

    @Inject
    private entityService: EntityService;

    repeater: AtomRepeater;

    async init() {

        this.renderer = <div>
            <div>
                <AtomRepeater
                    presenter={Bind.presenter((c) => this.repeater = c)}
                    items={this.items}
                    data-layout="data-grid"
                    selectOnClick={true}
                    data-selection-updated-event="selection-updated"
                    { ... InfiniteRepeater.pagedItems((start) =>
                        (c, e, cancelToken) =>
                            this.loadItems({
                                start,
                                search: this.search,
                                _v: this.version,
                                cancelToken
                            })
                    )}
                    itemRenderer={(item: IImportTask) => <div>
                        <label text={item.destNamespace?.name ?? item.destBucket.namespace?.name}/>
                        <label text={item.destBucket?.name}/>
                        <label text={item.status}/>
                    </div>}
                    />
            </div>
        </div>;

        this.footerRenderer = () => <footer>
            <AddIconTextButton
                data-click-event="add-item"
                />
        </footer>;
        
    }

    loadItems({ start, search, cancelToken, _v }) {
        let q = this.entityService.query(ImportTask);
        if(search) {
            search = search + "%";
            q = q.where({ search }, (p) =>
                (x) =>
                    Sql.text.iLike(x.destNamespace.name, p.search)
                    || Sql.text.iLike(x.destBucket.name, p.search)
            )
        }
        return q
            .include((x) => [x.destNamespace, x.destBucket.namespace])
            .toPage({
                start,
                size: 50,
                cancelToken
            })
    }

    @Action({ onEvent: "add-item"})
    async addItem() {
        const r = await PageNavigator.pushPageForResult(ImportPage, {});
        this.items.add(r);
    }

    @Action({ onEvent: "selection-updated", defer:10})
    async openDetailPage() {
        const { selectedItem } = this.repeater;
        if (!selectedItem) {
            return;
        }
        this.openDetail(ImportDetailPage, selectedItem);
    }    

}