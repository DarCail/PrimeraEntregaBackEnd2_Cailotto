import mongoose from "mongoose";

export const connectToMongoDB = async () => {
    try{
        await mongoose.connect('mongodb://127.0.0.1:27017/backend76865');
        console.log(`✅ MongoDB conectado exitosamente.!!!`);
    }catch(error){
        console.error(error);
        process.exit(1);
    }
};

export const connectToMongoDBAtlas = async () => {
       try{
        await mongoose.connect('mongodb+srv://dariocailotto_db_user:locura12@cluster0.9dzgbof.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0');
        console.log(`MongoDB Atlas conectado exitosamente.!!!`);
    }catch(error){
        console.error(error);
        process.exit(1);
    }
};

export const connectMongoDBAltas = async () => {
    try {
        const uri = process.env.MONGO_URI_ATLAS;
        if (!uri) throw new Error("Falta MONGO_URI_ATLAS en el .env");
        await mongoose.connect(uri, baseMongooseOpts)
        console.log('✅ MongoAltas conectado exitosamente.!!')
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

export const connectAuto = async () => {
    const target = (process.env.MONGO_TARGET || "LOCAL").toUpperCase();
    if(target === "ATLAS") return connectMongoDBAltas();
    return connectToMongoDB();
}