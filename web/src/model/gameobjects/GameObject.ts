class GameObject {
    constructor(type) {
        this.type = type;
    }

    get typeClass() {
        return this.type.typeName;
    }
}

export { GameObject };
