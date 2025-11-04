using Microsoft.AspNetCore.Mvc;
using PersonalRegister.Domain; // Behövs för ISnapshotStore<Worker>
using PersonalRegister.Persistence;

namespace PersonalRegister.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private readonly IWorkerRepository _repo;
    // NYTT: Fält för att spara snapshot store
    private readonly ISnapshotStore<Worker> _snapshotStore; 

    // NYTT: Injektion av både Repository OCH SnapshotStore
    public AdminController(IWorkerRepository repo, ISnapshotStore<Worker> snapshotStore)
    {
        _repo = repo;
        _snapshotStore = snapshotStore;
    }
    
    // DELETE-endpoint för att radera all personal
    [HttpDelete("all")]
    public IActionResult DeleteAll()
    {
        _repo.ClearAll(); // Steg 1: Rensa datan från RAM
        
        // Steg 2: Skriv den tomma datan till snapshot.ndjson för permanent rensning
        _snapshotStore.Write(_repo.All()); // _repo.All() returnerar nu en tom lista
        
        return NoContent(); // 204 No Content är standard för lyckad radering utan returdata
    }
}