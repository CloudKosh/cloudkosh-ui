import DISingleton from "@web-atoms/core/dist/di/DISingleton.js";
import { IContainerMetric, ILogItem, IMetricItem, IServerMetric, ServerMetric } from "../../../../model/model.js";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import EntityService from "../../../../core/EntityService.js";

interface IContainerFolder {
    name: string;
    containers: IContainerMetric[];
}

declare module "../../../../model/model.js" {
    interface IServerMetric {
        folders: IContainerFolder[];
    }

    interface IContainerMetric {
        containerName?: string;
    }
}

@DISingleton()
export default class MetricService {

    servers = [] as IServerMetric[];

    containers = [] as IContainerMetric[];

    logs = [] as ILogItem[];

    metrics = [] as IMetricItem[];

    serverMap = new Map<string,IServerMetric>();
    serverFoldersMap = new Map<string,IContainerFolder>();
    containerMap = new Map<string,IContainerMetric>();

    @Inject
    private entityService: EntityService;

    constructor() {
        setTimeout(() =>this.loadContainers().catch(console.error), 1);
    }

    async loadContainers() {
        const servers = await this.entityService.query(ServerMetric)
            .include((x) => x.containers)
            .toArray({ hideActivityIndicator: true });

        for(const server of servers) {
            let s = this.serverMap.get(server.serverID);
            if(!s) {
                s = server;
                s.containers ??= [];
                s.folders ??= [];
                this.serverMap.set(server.serverID, s);
                this.servers.add(s);
            }
            s.cpu = server.cpu;
            s.memory = server.memory;
            s.dateUpdated = server.dateUpdated;
            s.status = server.status;
            for(const container of server.containers) {

                const key = container.serverID + "/" + container.container;
                const c = this.containerMap.get(key);
                if(!c) {
                    this.containerMap.set(key, container);
                    s.containers.add(container);

                    const folders = container.container.split("/");
                    if(folders.length===1) {
                        folders.push(folders[0]);
                    }
                    const [folder, name] = folders;
                    container.containerName = name;
                    const folderKey = `${container.serverID}/${folder}`
                    let cf = this.serverFoldersMap.get(folderKey);
                    if(!cf) {
                        cf = { name: folder, containers: [] };
                        this.serverFoldersMap.set(folderKey, cf);
                        s.folders.add(cf);
                    }
                    cf.containers.add(container);
                    continue;
                }
                c.cpu = container.cpu;
                c.memory = container.memory;
                c.dateUpdated = container.dateUpdated;
                c.status = container.status;
            }
        }
        
        setTimeout(() => this.loadContainers().catch(console.error), 15000);
    }

}