import api from "../../api/api";
import { getAuthHeaders } from "../../api/authHeaders";
import { calculateTotalCost, submitPrinterData, submitMaterialData, submitJobData, submitBusinessData } from "../../api/costCalculatorApi";
import { getMessages, sendMessage, markMessageAsRead } from "../../api/messageApi";
import { getPrintQueue, addPrintToQueue, updateQueuedPrint, deleteQueuedPrint, addRequestToQueue, completePaymentAndAddToQueue } from "../../api/printQueueApi";
import { getSavedBuilds, createSavedBuild, getSavedBuild, updateSavedBuild, loadSavedBuild, deleteSavedBuild } from "../../api/savedBuildsApi";
import { getAllShopList, getCertainShoplist, vendorCreateProduct, updateCertainShoplist, deleteCertainShoplist, customerRequestProduct, getCommissionRequest, getCommissionRequests, submitCommissionQuote, decideCommissionRequest, declineCommissionRequest } from "../../api/shopApi";

jest.mock("../../api/api", () => ({ get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() }));
jest.mock("../../api/authHeaders", () => ({ getAuthHeaders: jest.fn(() => ({ Authorization: "Bearer test-token" })) }));

describe("frontend API endpoint helpers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockResolvedValue({ data: { ok: true } });
    api.post.mockResolvedValue({ data: { ok: true } });
    api.put.mockResolvedValue({ data: { ok: true } });
    api.patch.mockResolvedValue({ data: { ok: true } });
    api.delete.mockResolvedValue({ data: { ok: true } });
  });

  test("calls cost calculator endpoints", async () => {
    await calculateTotalCost({ total: 10 });
    await submitPrinterData({ model: "A" });
    await submitMaterialData({ material: "PLA" });
    await submitJobData({ hours: 2 });
    await submitBusinessData({ margin: 50 });
    expect(api.post).toHaveBeenCalledWith("/api/cost-calculator", { total: 10 }, expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/cost-calculator/printer", { model: "A" }, expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/cost-calculator/material", { material: "PLA" }, expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/cost-calculator/job-details", { hours: 2 }, expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/cost-calculator/business", { margin: 50 }, expect.anything());
  });

  test("calls message endpoints", async () => {
    await getMessages();
    await sendMessage({ body: "hello" });
    await markMessageAsRead(4);
    expect(api.get).toHaveBeenCalledWith("/api/messages");
    expect(api.post).toHaveBeenCalledWith("/api/messages", { body: "hello" });
    expect(api.patch).toHaveBeenCalledWith("/api/messages/4/read");
  });

  test("calls print queue endpoints", async () => {
    await getPrintQueue();
    await addPrintToQueue({ build_id: 1 });
    await updateQueuedPrint({ priority: 2 }, 3);
    await deleteQueuedPrint(3);
    await addRequestToQueue(5);
    await completePaymentAndAddToQueue(5);
    expect(api.get).toHaveBeenCalledWith("/api/print-queue", expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/print-queue", { build_id: 1 }, expect.anything());
    expect(api.put).toHaveBeenCalledWith("/api/print-queue/3", { priority: 2 }, expect.anything());
    expect(api.delete).toHaveBeenCalledWith("/api/print-queue/3", expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/print-queue/from-request/5/payment", {}, expect.anything());
  });

  test("calls saved-build endpoints", async () => {
    await getSavedBuilds();
    await createSavedBuild({ name: "Build" });
    await getSavedBuild(1);
    await updateSavedBuild(1, { name: "Updated" });
    await loadSavedBuild(1);
    await deleteSavedBuild(1);
    expect(api.get).toHaveBeenCalledWith("/api/saved-builds", expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/saved-builds", { name: "Build" }, expect.anything());
    expect(api.get).toHaveBeenCalledWith("/api/saved-builds/1", expect.anything());
    expect(api.put).toHaveBeenCalledWith("/api/saved-builds/1", { name: "Updated" }, expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/saved-builds/1/load", {}, expect.anything());
    expect(api.delete).toHaveBeenCalledWith("/api/saved-builds/1", expect.anything());
  });

  test("calls shop and commission endpoints", async () => {
    const imageFile = new File(["image"], "model.png", { type: "image/png" });
    await getAllShopList();
    await getCertainShoplist(2);
    await vendorCreateProduct({ title: "Model", description: "A model", material_type: "PLA", base_price: 10, category: "Models", imageFile });
    await updateCertainShoplist(2, { title: "Updated" });
    await deleteCertainShoplist(2);
    await customerRequestProduct(2, { message: "Please print" });
    await getCommissionRequest(7);
    await getCommissionRequests();
    await submitCommissionQuote(7, { quote: 25 });
    await decideCommissionRequest(7, "accept", "Approved");
    await declineCommissionRequest(7);
    expect(api.get).toHaveBeenCalledWith("/api/shop", expect.anything());
    expect(api.post).toHaveBeenCalledWith("/api/commission-requests", { listing_id: 2, message: "Please print" }, expect.anything());
    expect(api.put).toHaveBeenCalledWith("/api/commission-requests/7/decision", { action: "accept", client_message: "Approved" }, expect.anything());
    expect(api.put).toHaveBeenCalledWith("/api/commission-requests/7/vendor-decline", {}, expect.anything());
  });
});
