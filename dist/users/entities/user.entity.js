"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEntity = void 0;
class UserEntity {
    constructor(user) {
        this.id = user.id;
        this.email = user.email;
        this.name = user.name;
        this.role = user.role;
        this.teamId = user.teamId;
        this.deviceToken = user.deviceToken;
        this.createdAt = user.createdAt;
    }
    static from(user) {
        return new UserEntity(user);
    }
}
exports.UserEntity = UserEntity;
//# sourceMappingURL=user.entity.js.map