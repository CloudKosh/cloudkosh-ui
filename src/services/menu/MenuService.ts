import DISingleton from "@web-atoms/core/dist/di/DISingleton.js";
import { INamespace } from "../../model/model.js";

@DISingleton()
export default class MenuService {

    metrics: INamespace[] = [];

    
}