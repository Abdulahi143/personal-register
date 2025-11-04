using Microsoft.AspNetCore.Mvc;
using PersonalRegister.Domain;
using PersonalRegister.Persistence;

namespace PersonalRegister.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WorkersController : ControllerBase
{
    private readonly IWorkerRepository _repo;

    public WorkersController(IWorkerRepository repo) => _repo = repo;

    [HttpGet]
    public IActionResult Get([FromQuery] string? q, [FromQuery] ShiftType? shift, [FromQuery] WorkerStatus? status,
        [FromQuery] int take = 500000)
        => Ok(_repo.Search(q, shift, status, take));

    public record CreateWorkerDto(string Name, string Shift, bool SafetyShoes);

    [HttpPost]
    public IActionResult Post([FromBody] CreateWorkerDto dto)
    {
        if (dto is null) return BadRequest("Request body required");
        if (string.IsNullOrWhiteSpace(dto.Name)) return BadRequest("Namn krävs!");
        if (!dto.SafetyShoes) return BadRequest("Skyddsskor krävs.");
        if (!Enum.TryParse<ShiftType>(dto.Shift, true, out var shift))
            return BadRequest($"Invalid shift: {dto.Shift}");

        var now = DateTimeOffset.UtcNow;
        var saved = _repo.Upsert(new Worker(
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
            LastLoadedAt: now // ← Här sparar vi när man sparar!
        ), now);

        return CreatedAtAction(nameof(Get), new { id = saved.Id }, saved);
    }

    [HttpDelete("{id}")]
    public IActionResult Delete(string id)
        => _repo.Delete(id) ? NoContent() : NotFound();
    
    public record UpdateWorkerDto(string Name, string Shift, bool SafetyShoes, WorkerStatus Status);

    [HttpPut("{id}")]
    public IActionResult Put(string id, [FromBody] UpdateWorkerDto dto)
    {
        if (dto is null) return BadRequest("Request body required");
        if (string.IsNullOrWhiteSpace(dto.Name)) return BadRequest("Name required");
        if (!dto.SafetyShoes) return BadRequest("Skyddsskor krävs.");
        if (!Enum.TryParse<ShiftType>(dto.Shift, true, out var shift)) return BadRequest($"Invalid shift: {dto.Shift}");

        if (!_repo.TryGet(id, out var existing)) return NotFound();

        var now = DateTimeOffset.UtcNow;
        var updated = existing with
        {
            Name = dto.Name,
            Shift = shift,
            Status = dto.Status
        };

        var saved = _repo.Upsert(updated, now);
        return Ok(saved);
    }

}