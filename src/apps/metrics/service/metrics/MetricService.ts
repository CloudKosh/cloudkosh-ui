import DISingleton from "@web-atoms/core/dist/di/DISingleton.js";
import { IContainerMetric, ILogItem, IMetricItem, IServerMetric, ServerMetric } from "../../../../model/model.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../../core/EntityService.js";

@DISingleton()
export default class MetricService {

    servers = [] as IServerMetric[];

    containers = [] as IContainerMetric[];

    logs = [] as ILogItem[];

    metrics = [] as IMetricItem[];

    containerMap = new Map<string,IContainerMetric>();
    serverMap = new Map<string,IServerMetric>();

    @Inject
    private entityService: EntityService;

    constructor() {
        setInterval(() => {
            this.loadContainers().catch(console.error);
        }, 15000);
    }

    async loadContainers() {
        const servers = await this.entityService.query(ServerMetric)
            .include((x) => x.containers)
            .toArray();

        for(const server of servers) {
            let s = this.serverMap.get(server.serverHost);
            if(!s) {
                s = server;
                this.serverMap.set(server.serverHost, s);
                this.servers.add(s);
                continue;
            }
            s.cpu = server.cpu;
            s.memory = server.memory;
            s.dateUpdated = server.dateUpdated;
            s.status = server.status;
            s.containers ??= [];
            if(!server.containers?.length) {
                continue;
            }
            for(const container of server.containers) {
                const key = `${container.serverHost}/${container.container}`;
                let c = this.containerMap.get(key);
                if(!c) {
                    c = container;
                    this.containerMap.set(key, c);
                    this.containers.add(c);
                    s.containers.add(c);
                    continue;
                }
                c.cpu = container.cpu;
                c.memory = container.memory;
                c.dateUpdated = container.dateUpdated;
                c.status = container.status;
            }
        }
        
    }

}