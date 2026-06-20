const mongoose = require("mongoose");
const mongoURL = "mongodb+srv://imwcrm2024:LTTEPOMBecnQb9y5@imwcrmcluster.ny7rk.mongodb.net/PROD-IMWCRMDB?retryWrites=true&w=majority&appName=IMWCRMCLUSTER"
const mongoDB = async () => {
    try {
        await mongoose.connect(mongoURL);
        console.log("Connected to MongoDB.....");

        const fetchedData = mongoose.connection.db.collection("users");
        const fetchedData1 = mongoose.connection.db.collection("userdatas");

        const users = await fetchedData.find({}).toArray();
        const userDatas = await fetchedData1.find({}).toArray();

        return { users, userDatas };
    }

    catch (error) {
        console.error("Error connecting to MongoDB:", error.message);
    }
};
module.exports = mongoDB;
