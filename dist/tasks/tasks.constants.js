"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ALLOWED_TRANSITIONS = void 0;
exports.canTransition = canTransition;
const client_1 = require("@prisma/client");
exports.ALLOWED_TRANSITIONS = {
    [client_1.TaskStatus.PENDING]: [client_1.TaskStatus.IN_PROGRESS],
    [client_1.TaskStatus.IN_PROGRESS]: [client_1.TaskStatus.COMPLETED, client_1.TaskStatus.PENDING],
    [client_1.TaskStatus.COMPLETED]: [],
};
function canTransition(from, to) {
    if (from === to) {
        return true;
    }
    return exports.ALLOWED_TRANSITIONS[from].includes(to);
}
//# sourceMappingURL=tasks.constants.js.map