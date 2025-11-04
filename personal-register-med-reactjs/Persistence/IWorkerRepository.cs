using PersonalRegister.Domain;

namespace PersonalRegister.Persistence;

public interface IWorkerRepository
{
    Worker Upsert(Worker w, DateTimeOffset now);
    IEnumerable<Worker> Search(string? q, ShiftType? shift, WorkerStatus? status, int take = 500000, int skip = 0);
    bool Delete(string id);
    IEnumerable<Worker> All();
    bool TryGet(string id, out Worker w);
    
    // NYTT: Metod för att stödja AdministrationController.DeleteAll()
    void ClearAll();
}