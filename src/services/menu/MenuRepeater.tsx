import AtomRepeater from "@web-atoms/web-controls/dist/basic/AtomRepeater.js";
import "./MenuRepeater.global.css";
import { Inject } from "@web-atoms/core/dist/di/Inject.js";
import XNode from "@web-atoms/core/dist/core/XNode.js";
import MenuService from "./MenuService.js";

export default class MenuRepeater extends AtomRepeater {

    @Inject
    menuService: MenuService;

    constructor(app, e = document.createElement("menu-repeater")) {
        super(app, e);

        this.render(<div/>);
    }
}