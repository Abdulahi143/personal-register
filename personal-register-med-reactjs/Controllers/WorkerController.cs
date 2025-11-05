using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using PersonalRegister.Domain;
using PersonalRegister.Persistence;

namespace PersonalRegister.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class WorkersController : ControllerBase
    {
        private readonly IWorkerRepository _repo;

        public WorkersController(IWorkerRepository repo) => _repo = repo;

        [HttpGet]
        public ActionResult<IEnumerable<Worker>> Get(
            [FromQuery] string? q,
            [FromQuery] ShiftType? shift,
            [FromQuery] WorkerStatus? status,
            [FromQuery] int take = 500000,
            [FromQuery] int skip = 0)
        {
            var results = _repo.Search(q, shift, status, take, skip);
            return Ok(results);
        }

        public record CreateWorkerDto(
            [Required] string Name,
            [Required] string Shift,
            bool SafetyShoes);

        [HttpPost]
        public ActionResult<Worker> Post([FromBody] CreateWorkerDto dto)
        {
            // Nur: [ApiController] + DataAnnotations take care of null/required checks
            if (!Enum.TryParse<ShiftType>(dto.Shift, true, out var shift))
                return BadRequest($"Invalid shift: {dto.Shift}");

            if (!dto.SafetyShoes)
                return BadRequest("Safety shoes are required.");

            var now = DateTimeOffset.UtcNow;
            var worker = new Worker(
                Id: Guid.NewGuid().ToString("N"),
                Name: dto.Name,
                Shift: shift,
                Status: WorkerStatus.ACTIVE,
                HiredAt: now,
                ExpectedDeathAt: default,
                EmployerTaxRate: 0m,
                SafetyShoes: dto.SafetyShoes,
                CreatedAt: now,
                LastModifiedAt: now,
                LastLoadedAt: now
            );

            var saved = _repo.Upsert(worker, now);

            return CreatedAtAction(nameof(Get), new { id = saved.Id }, saved);
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(string id) =>
            _repo.Delete(id) ? NoContent() : NotFound();

        public record UpdateWorkerDto(
            [Required] string Name,
            [Required] string Shift,
            bool SafetyShoes,
            WorkerStatus Status);

        [HttpPut("{id}")]
        public ActionResult<Worker> Put(string id, [FromBody] UpdateWorkerDto dto)
        {
            if (!Enum.TryParse<ShiftType>(dto.Shift, true, out var shift))
                return BadRequest($"Invalid shift: {dto.Shift}");

            if (!_repo.TryGet(id, out var existing))
                return NotFound();

            var now = DateTimeOffset.UtcNow;
            var updated = existing with
            {
                Name = dto.Name,
                Shift = shift,
                SafetyShoes = dto.SafetyShoes,
                Status = dto.Status,
                LastModifiedAt = now
            };

            var saved = _repo.Upsert(updated, now);
            return Ok(saved);
        }
    }
}
