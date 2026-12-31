import DISingleton from "@web-atoms/core/dist/di/DISingleton.js";
import MetricsDb from "./MetricsDb.js";
import { CancelToken } from "@web-atoms/core/dist/core/types.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../../core/EntityService.js";
import sleep from "../../../../core/sleep.js";


@DISingleton()
export default class MetricService {

    @Inject
    private entityService: EntityService;

    private data: MetricsDb;

    private interval;

    constructor() {
    }

    async get(serverID: string, container: string) {
        for(;;) {
            const c = this.data?.getContainer(serverID, container);
            if(c) {
                return c;
            }
            await sleep(1000);
        }
    }

    async loadServers(metricGroupID: number, cancelToken: CancelToken) {
        clearInterval(this.interval);
        this.data = new MetricsDb(this.entityService, metricGroupID);
        await this.data.loadContainers();
        this.interval = setInterval(() => this.data.loadContainers().catch(console.error), 15000);
        return this.data.servers;
    }

}