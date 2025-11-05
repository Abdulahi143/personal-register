using Microsoft.AspNetCore.Mvc;
using PersonalRegister.Domain;
using PersonalRegister.Persistence;

namespace PersonalRegister.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly IWorkerRepository _repo;
        private readonly ISnapshotStore<Worker> _snapshot;

        public AdminController(IWorkerRepository repo, ISnapshotStore<Worker> snapshot)
        {
            _repo = repo;
            _snapshot = snapshot;
        }

        //Abdulahi: DELETE /api/admin/all
        [HttpDelete("all")]
        public async Task<IActionResult> DeleteAll()
        {
            _repo.ClearAll();

            //Ömer: Explicit immediate snapshot after destructive admin action.
            await _snapshot.WriteAsync(_repo.All());

            return NoContent();
        }

        //Abdulahi: GET /api/admin/birthCount
        [HttpGet("birthCount")]
        public ActionResult<int> GetBirthCount()
        {
            if (_repo is InMemoryWorkerRepository memRepo)
                return Ok(memRepo.TotalBirths);
            return Ok(0);
        }

        // Abdulahi: GET /api/admin/deceasedCount
        [HttpGet("deceasedCount")]
        public ActionResult<int> GetDeceasedCount()
        {
            if (_repo is InMemoryWorkerRepository memRepo)
                return Ok(memRepo.TotalDeaths);
            return Ok(0);
        }
    }
}