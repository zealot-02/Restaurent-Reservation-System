import { createTable, getTables, deleteTable } from "../services/table.service.js";

export const addTable = async (req, res, next) => {
  try {
    const table = await createTable(req.body);

    res.status(201).json({
      success: true,
      message: "Table added successfully",
      table,
    });
  } catch (error) {
    next(error);
  }
};

export const fetchTables = async (req, res, next) => {
  try {
    // Pass authenticated user credentials to query owned table assets
    const tables = await getTables(req.user._id, req.user.role);

    res.status(200).json({
      success: true,
      tables,
    });
  } catch (error) {
    next(error);
  }
};

export const removeTable = async (req, res, next) => {
  try {
    await deleteTable(req.params.id);

    res.status(200).json({
      success: true,
      message: "Table deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};