export default class UserFcmToken {
    public id: number | undefined;
    public userId: number;
    public entityId: number;
    public userUuid: string;
    public token: string;

    constructor(data: {
        id?: number;
        userId: number;
        entityId: number;
        userUuid: string;
        token: string;
    }) {
        this.id = data.id;
        this.userId = data.userId;
        this.entityId = data.entityId;
        this.userUuid = data.userUuid;
        this.token = data.token;
    }
}
