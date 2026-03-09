class GameObjectType {
    constructor(type) {
        this.type = type;
    }
    createObject() {
        return new this.type.classObject(this);
    }

    get typeName() {
        return this.type.typeName;
    }
}

export { GameObjectType };
