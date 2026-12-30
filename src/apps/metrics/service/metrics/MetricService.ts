import DISingleton from "@web-atoms/core/dist/di/DISingleton.js";
import MetricsDb from "./MetricsDb.js";
import { CancelToken } from "@web-atoms/core/dist/core/types.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../../core/EntityService.js";


@DISingleton()
export default class MetricService {

    @Inject
    private entityService: EntityService;

    private data: MetricsDb;

    private interval;

    constructor() {
    }

    get(serverID: string, container: string) {
        return this.data.getContainer(serverID, container);
    }

    async loadServers(metricGroupID: number, cancelToken: CancelToken) {
        clearInterval(this.interval);
        this.data = new MetricsDb(this.entityService, metricGroupID);
        await this.data.loadContainers();
        this.interval = setInterval(() => this.data.loadContainers().catch(console.error), 15000);
        return this.data.servers;
    }

}